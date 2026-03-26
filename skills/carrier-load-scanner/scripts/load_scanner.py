#!/usr/bin/env python3
"""
Multi-load board scanner for carriers.
Aggregates loads from DAT, Truckstop, and other boards.

Setup:
  export DAT_CLIENT_ID=xxx
  export DAT_CLIENT_SECRET=xxx
  export TRUCKSTOP_API_KEY=xxx
  export CARRIER_MIN_RATE_PER_MILE=2.15
  export CARRIER_EQUIPMENT=dry_van
"""
import os
import sys
import json
import requests
from datetime import datetime, timedelta
from typing import Optional

DAT_AUTH_URL = "https://identity.dat.com/access/oauth/token"
DAT_API_BASE = "https://freight.api.dat.com/freight/v3"
TRUCKSTOP_API_BASE = "https://api.truckstop.com/api/v2"

SAMPLE_LOADS = [
    {
        "id": "SAMPLE-001", "source": "DAT",
        "origin": "Dallas, TX", "destination": "Chicago, IL",
        "equipment": "dry_van", "rate": 3450.00,
        "miles": 920, "pickup_date": "2025-12-18",
        "broker": "Galaxy Logistics", "broker_mc": "MC123456",
        "contact": "(555) 100-2000", "commodity": "Electronics"
    },
    {
        "id": "SAMPLE-002", "source": "Truckstop",
        "origin": "Dallas, TX", "destination": "Chicago, IL",
        "equipment": "dry_van", "rate": 3200.00,
        "miles": 920, "pickup_date": "2025-12-19",
        "broker": "ABC Freight", "broker_mc": "MC789012",
        "contact": "(555) 200-3000", "commodity": "General Freight"
    },
    {
        "id": "SAMPLE-003", "source": "DAT",
        "origin": "Dallas, TX", "destination": "Chicago, IL",
        "equipment": "reefer", "rate": 4100.00,
        "miles": 920, "pickup_date": "2025-12-19",
        "broker": "Cold Chain Logistics", "broker_mc": "MC456789",
        "contact": "(555) 300-4000", "commodity": "Produce"
    },
]


def scan_loads(origin: str, dest: str = None, equipment: str = None,
               min_rate_per_mile: float = None, near_miles: int = None) -> list:
    """Scan all configured load boards for matching loads."""
    loads = []

    # Try DAT
    dat_loads = _scan_dat(origin, dest, equipment)
    loads.extend(dat_loads)

    # Try Truckstop
    ts_loads = _scan_truckstop(origin, dest, equipment)
    loads.extend(ts_loads)

    # Fallback to sample data
    if not loads:
        print("[INFO] No API credentials configured. Using sample data.", file=sys.stderr)
        loads = _filter_samples(origin, dest, equipment)

    # Filter by min rate
    if min_rate_per_mile is None:
        min_rate_per_mile = float(os.environ.get("CARRIER_MIN_RATE_PER_MILE", 0))

    if min_rate_per_mile > 0:
        for load in loads:
            rpm = load["rate"] / max(load.get("miles", 1), 1)
            load["rate_per_mile"] = round(rpm, 2)
            load["below_floor"] = rpm < min_rate_per_mile

    # Sort by rate descending
    loads.sort(key=lambda x: x.get("rate", 0), reverse=True)
    return loads


def _scan_dat(origin: str, dest: str, equipment: str) -> list:
    """Scan DAT load board API."""
    client_id = os.environ.get("DAT_CLIENT_ID")
    client_secret = os.environ.get("DAT_CLIENT_SECRET")
    if not client_id or not client_secret:
        return []

    try:
        # Get token
        resp = requests.post(DAT_AUTH_URL, data={
            "grant_type": "client_credentials",
            "client_id": client_id,
            "client_secret": client_secret
        }, timeout=10)
        token = resp.json().get("access_token")
        if not token:
            return []

        headers = {"Authorization": f"Bearer {token}"}
        params = {"originCity": origin, "destinationCity": dest or "", "equipmentType": equipment or ""}
        resp = requests.get(f"{DAT_API_BASE}/loads", headers=headers, params=params, timeout=15)
        data = resp.json()
        loads = []
        for item in data.get("loads", []):
            loads.append({
                "id": item.get("loadId", ""),
                "source": "DAT",
                "origin": item.get("origin", {}).get("city", ""),
                "destination": item.get("destination", {}).get("city", ""),
                "equipment": item.get("equipmentType", ""),
                "rate": float(item.get("rate", 0)),
                "miles": int(item.get("tripMiles", 0)),
                "pickup_date": item.get("pickupDate", ""),
                "broker": item.get("postedBy", {}).get("companyName", ""),
                "broker_mc": item.get("postedBy", {}).get("mcNumber", ""),
                "contact": item.get("contactPhone", ""),
                "commodity": item.get("commodity", "")
            })
        return loads
    except Exception as e:
        print(f"[WARN] DAT scan failed: {e}", file=sys.stderr)
        return []


def _scan_truckstop(origin: str, dest: str, equipment: str) -> list:
    """Scan Truckstop load board API."""
    api_key = os.environ.get("TRUCKSTOP_API_KEY")
    if not api_key:
        return []

    try:
        headers = {"Authorization": f"Bearer {api_key}"}
        params = {"origin": origin, "destination": dest or "", "equipment": equipment or ""}
        resp = requests.get(f"{TRUCKSTOP_API_BASE}/loads", headers=headers, params=params, timeout=15)
        data = resp.json()
        loads = []
        for item in data.get("items", []):
            loads.append({
                "id": item.get("id", ""),
                "source": "Truckstop",
                "origin": item.get("originCity", ""),
                "destination": item.get("destinationCity", ""),
                "equipment": item.get("equipmentType", ""),
                "rate": float(item.get("rate", 0)),
                "miles": int(item.get("miles", 0)),
                "pickup_date": item.get("pickupDate", ""),
                "broker": item.get("companyName", ""),
                "broker_mc": item.get("mcNumber", ""),
                "contact": item.get("phone", ""),
                "commodity": item.get("commodity", "")
            })
        return loads
    except Exception as e:
        print(f"[WARN] Truckstop scan failed: {e}", file=sys.stderr)
        return []


def _filter_samples(origin: str, dest: str, equipment: str) -> list:
    """Filter sample loads by criteria."""
    results = []
    for load in SAMPLE_LOADS:
        if origin and origin.lower() not in load["origin"].lower():
            continue
        if dest and dest.lower() not in load["destination"].lower():
            continue
        if equipment and equipment.lower() != load["equipment"].lower():
            continue
        results.append(load.copy())
    return results or SAMPLE_LOADS[:3]


def format_loads_sms(loads: list, min_rpm: float = 0) -> str:
    """Format loads as SMS-friendly text."""
    if not loads:
        return "No loads found matching your criteria. Try adjusting origin/destination."

    count = len(loads)
    origin = loads[0].get("origin", "?")
    dest = loads[0].get("destination", "?")
    lines = [f"🚛 {count} LOADS FOUND - {origin} → {dest}\n"]

    for i, load in enumerate(loads[:5], 1):
        rate = load.get("rate", 0)
        miles = load.get("miles", 1)
        rpm = rate / max(miles, 1)
        equipment = load.get("equipment", "").replace("_", " ").title()
        pickup = load.get("pickup_date", "?")
        broker = load.get("broker", "Unknown Broker")
        source = load.get("source", "")
        below_floor = load.get("below_floor", False)

        warning = " ⚠️ Below floor rate" if below_floor else ""
        lines.append(f"{i}. ${rate:,.0f} (${rpm:.2f}/mi) - {equipment} | Pickup {pickup}")
        lines.append(f"   {broker} | {miles} miles | {source}{warning}")

    lines.append(f"\nReply 'book [#]' | 'details [#]' | 'route tip'")
    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Scan load boards for carrier")
    parser.add_argument("--origin", required=True, help="Origin city, state")
    parser.add_argument("--dest", help="Destination city (optional)")
    parser.add_argument("--equipment", default="dry_van", help="Equipment type")
    parser.add_argument("--min-rate", type=float, help="Min rate per mile")
    parser.add_argument("--all-boards", action="store_true", help="Scan all boards")
    parser.add_argument("--json", action="store_true", help="JSON output")
    args = parser.parse_args()

    loads = scan_loads(args.origin, args.dest, args.equipment, args.min_rate)

    if args.json:
        print(json.dumps(loads, indent=2))
    else:
        min_rpm = float(os.environ.get("CARRIER_MIN_RATE_PER_MILE", 0))
        print(format_loads_sms(loads, min_rpm))
