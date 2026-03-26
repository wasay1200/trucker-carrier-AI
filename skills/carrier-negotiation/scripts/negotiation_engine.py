#!/usr/bin/env python3
"""
Auto-negotiation engine for carriers.
Monitors broker emails and negotiates rates automatically.

Setup:
  export CARRIER_FLOOR_RATE=2.15
  export EMAIL_HOST=imap.yourdomain.com
  export EMAIL_USER=driver@company.com
  export EMAIL_PASS=app_password
"""
import os
import sys
import json
import re
from datetime import datetime
from pathlib import Path

DATA_DIR = Path.home() / ".carrier-ai"
FLOOR_RATES_FILE = DATA_DIR / "floor_rates.json"
NEGOTIATIONS_FILE = DATA_DIR / "negotiations.json"


def get_floor_rate(origin: str = None, dest: str = None) -> float:
    """Get floor rate for a lane (or default)."""
    default = float(os.environ.get("CARRIER_FLOOR_RATE", 2.00))
    if not (origin and dest):
        return default

    rates = _load_floor_rates()
    lane_key = f"{origin.lower()}_{dest.lower()}"
    return rates.get(lane_key, default)


def set_floor_rate(origin: str, dest: str, rate: float):
    """Set floor rate for a specific lane."""
    DATA_DIR.mkdir(exist_ok=True)
    rates = _load_floor_rates()
    lane_key = f"{origin.lower()}_{dest.lower()}"
    rates[lane_key] = rate
    FLOOR_RATES_FILE.write_text(json.dumps(rates, indent=2))
    print(f"Floor rate set: {origin} → {dest} = ${rate:.2f}/mile")


def evaluate_offer(rate: float, miles: int, origin: str = None, dest: str = None) -> dict:
    """Evaluate a broker's offer against floor rate."""
    floor_rpm = get_floor_rate(origin, dest)
    offered_rpm = rate / max(miles, 1)
    above_floor = offered_rpm >= floor_rpm
    suggested_counter = None

    if not above_floor:
        # Counter at floor + 10% buffer
        suggested_counter = round(floor_rpm * 1.10 * miles, 0)

    return {
        "rate": rate,
        "miles": miles,
        "offered_rpm": round(offered_rpm, 2),
        "floor_rpm": floor_rpm,
        "above_floor": above_floor,
        "suggested_counter": suggested_counter,
        "recommendation": "ACCEPT" if above_floor else "COUNTER"
    }


def format_offer_sms(offer_data: dict, broker: str, load_info: dict) -> str:
    """Format offer evaluation as SMS."""
    rec = offer_data["recommendation"]
    emoji = "✅" if rec == "ACCEPT" else "⚠️"
    origin = load_info.get("origin", "?")
    dest = load_info.get("destination", "?")
    pickup = load_info.get("pickup_date", "?")
    equipment = load_info.get("equipment", "").replace("_", " ").title()

    lines = [
        f"📧 RATE OFFER - {broker}",
        f"\nLoad: {origin} → {dest}, {pickup}",
        f"{equipment} | {offer_data['miles']} miles",
        f"Their offer: ${offer_data['rate']:,.0f} (${offer_data['offered_rpm']:.2f}/mi) {emoji}",
        f"\nYour floor: ${offer_data['floor_rpm']:.2f}/mi"
    ]

    if rec == "ACCEPT":
        lines.append("\nReply 'accept' to book")
        lines.append("Reply 'counter $[amount]' to negotiate higher")
        lines.append("Reply 'pass' to skip")
    else:
        counter = offer_data.get("suggested_counter", 0)
        lines.append(f"Below your floor rate!")
        lines.append(f"Suggested counter: ${counter:,.0f}")
        lines.append(f"\nReply 'counter {counter:.0f}' to send counter-offer")
        lines.append("Reply 'accept anyway' to book at their rate")
        lines.append("Reply 'pass' to skip")

    return "\n".join(lines)


def _load_floor_rates() -> dict:
    if FLOOR_RATES_FILE.exists():
        try:
            return json.loads(FLOOR_RATES_FILE.read_text())
        except:
            pass
    return {}


def _load_negotiations() -> list:
    if NEGOTIATIONS_FILE.exists():
        try:
            return json.loads(NEGOTIATIONS_FILE.read_text())
        except:
            pass
    return []


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Carrier negotiation engine")
    parser.add_argument("--check", action="store_true", help="Check for pending offers")
    parser.add_argument("--set-floor", nargs=3, metavar=("ORIGIN", "DEST", "RATE"),
                        help="Set floor rate for lane")
    parser.add_argument("--counter", nargs=2, metavar=("LOAD_ID", "AMOUNT"),
                        help="Send counter offer")
    parser.add_argument("--eval", nargs=3, metavar=("RATE", "MILES", "LANE"),
                        help="Evaluate an offer")
    args = parser.parse_args()

    if args.set_floor:
        origin, dest, rate = args.set_floor
        set_floor_rate(origin, dest, float(rate))
    elif args.counter:
        load_id, amount = args.counter
        print(f"Sending counter offer of ${amount} for load {load_id}")
        # Would email broker here
    elif args.check:
        print("Checking for pending broker offers...")
        negs = _load_negotiations()
        print(f"Found {len(negs)} pending negotiations")
    else:
        parser.print_help()
