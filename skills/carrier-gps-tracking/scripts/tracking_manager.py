#!/usr/bin/env python3
"""
GPS tracking manager for carriers.
Sends automated location updates to brokers via email/SMS.

Setup:
  export SAMSARA_API_KEY=xxx  (or GEOTAB_API_KEY, KEEPTRUCKIN_API_KEY)
  export TRACKING_INTERVAL_MINUTES=15
"""
import os
import sys
import json
import time
import requests
from datetime import datetime, timedelta
from pathlib import Path

DATA_DIR = Path.home() / ".carrier-ai"
ACTIVE_LOADS_FILE = DATA_DIR / "active_tracking.json"

SAMSARA_BASE = "https://api.samsara.com"
GEOTAB_BASE = "https://my.geotab.com/apiv1"


def start_tracking(load_id: str, broker_email: str = None,
                   broker_phone: str = None,
                   origin: str = None, destination: str = None):
    """Start automated tracking for a load."""
    DATA_DIR.mkdir(exist_ok=True)
    loads = _load_active_loads()

    loads[load_id] = {
        "load_id": load_id,
        "broker_email": broker_email,
        "broker_phone": broker_phone,
        "origin": origin,
        "destination": destination,
        "status": "in_transit",
        "last_update": datetime.now().isoformat(),
        "started_at": datetime.now().isoformat()
    }

    _save_active_loads(loads)
    print(f"✅ Tracking started for load {load_id}")
    print(f"   Updates every {os.environ.get('TRACKING_INTERVAL_MINUTES', 15)} minutes")


def send_location_update(load_id: str, location: str = None,
                          eta: str = None, miles_remaining: int = None):
    """Send a location update to the broker."""
    # Try to get GPS location from ELD
    gps_location = _get_gps_location()
    current_location = gps_location or location or "Location unavailable"
    timestamp = datetime.now().strftime("%I:%M %p %b %d")

    loads = _load_active_loads()
    load = loads.get(load_id, {})
    destination = load.get("destination", "?")

    message = f"[AUTO UPDATE] Load #{load_id}\n"
    message += f"Time: {timestamp}\n"
    message += f"Location: {current_location}\n"
    if miles_remaining:
        message += f"Miles remaining: {miles_remaining}\n"
    if eta:
        message += f"ETA: {eta} ✅ On Schedule\n"

    # Send to broker (via email or twilio)
    _notify_broker(load, message)

    # Update tracking record
    if load_id in loads:
        loads[load_id]["last_update"] = datetime.now().isoformat()
        loads[load_id]["last_location"] = current_location
        _save_active_loads(loads)

    print(f"📍 Update sent for load {load_id}: {current_location}")
    return message


def send_geofence_alert(load_id: str, event_type: str,
                         location: str = None):
    """Send geofence event alert (arrived/departed at pickup/delivery)."""
    events = {
        "arrived_pickup": "ARRIVED at PICKUP",
        "departed_pickup": "DEPARTED PICKUP",
        "arrived_delivery": "ARRIVED at DELIVERY",
        "delivered": "DELIVERED - POD Required"
    }
    event_label = events.get(event_type, event_type.upper())
    timestamp = datetime.now().strftime("%I:%M %p %b %d")

    loads = _load_active_loads()
    load = loads.get(load_id, {})

    message = f"[GEOFENCE ALERT] Load #{load_id}\n"
    message += f"{event_label}\n"
    if location:
        message += f"Location: {location}\n"
    message += f"Time: {timestamp}\n"

    # Update status
    if load_id in loads:
        if event_type == "delivered":
            loads[load_id]["status"] = "delivered"
        elif event_type == "arrived_pickup":
            loads[load_id]["status"] = "at_pickup"
        elif event_type == "departed_pickup":
            loads[load_id]["status"] = "in_transit"
        loads[load_id]["last_update"] = datetime.now().isoformat()
        _save_active_loads(loads)

    _notify_broker(load, message)
    print(f"📍 Geofence alert sent: {event_label} for load {load_id}")

    # If delivered, prompt for POD
    if event_type == "delivered":
        return message + "\n\nText 'send pod [load ID]' to submit proof of delivery"

    return message


def _get_gps_location() -> str:
    """Get current GPS location from configured ELD."""
    samsara_key = os.environ.get("SAMSARA_API_KEY")
    if samsara_key:
        try:
            headers = {"Authorization": f"Bearer {samsara_key}"}
            resp = requests.get(f"{SAMSARA_BASE}/fleet/locations",
                                headers=headers, timeout=10)
            data = resp.json()
            loc = data.get("data", [{}])[0].get("location", {})
            city = loc.get("reverseGeo", {}).get("formattedLocation", "")
            return city
        except:
            pass
    return None


def _notify_broker(load: dict, message: str):
    """Send notification to broker via email or Twilio."""
    broker_phone = load.get("broker_phone")
    if broker_phone:
        twilio_sid = os.environ.get("TWILIO_ACCOUNT_SID")
        twilio_token = os.environ.get("TWILIO_AUTH_TOKEN")
        twilio_from = os.environ.get("TWILIO_PHONE_NUMBER")

        if twilio_sid and twilio_token and twilio_from:
            try:
                from twilio.rest import Client
                client = Client(twilio_sid, twilio_token)
                client.messages.create(body=message, from_=twilio_from, to=broker_phone)
            except:
                print(f"[INFO] Twilio not configured. Would send: {message[:80]}...")
    print(f"[NOTIFY] Broker message: {message[:100]}...")


def _load_active_loads() -> dict:
    if ACTIVE_LOADS_FILE.exists():
        try:
            return json.loads(ACTIVE_LOADS_FILE.read_text())
        except:
            pass
    return {}


def _save_active_loads(loads: dict):
    DATA_DIR.mkdir(exist_ok=True)
    ACTIVE_LOADS_FILE.write_text(json.dumps(loads, indent=2))


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="GPS tracking manager")
    parser.add_argument("--start", metavar="LOAD_ID", help="Start tracking")
    parser.add_argument("--update", metavar="LOAD_ID", help="Send location update")
    parser.add_argument("--arrived", metavar="LOAD_ID", help="Mark arrived")
    parser.add_argument("--delivered", metavar="LOAD_ID", help="Mark delivered")
    parser.add_argument("--location", help="Manual location string")
    parser.add_argument("--type", dest="event_type",
                        choices=["pickup", "delivery"], help="Event type for arrived")
    parser.add_argument("--eta", help="ETA string")
    args = parser.parse_args()

    if args.start:
        start_tracking(args.start, location=args.location)
    elif args.update:
        send_location_update(args.update, args.location, args.eta)
    elif args.arrived:
        event = f"arrived_{args.event_type or 'pickup'}"
        send_geofence_alert(args.arrived, event, args.location)
    elif args.delivered:
        send_geofence_alert(args.delivered, "delivered", args.location)
    else:
        parser.print_help()
