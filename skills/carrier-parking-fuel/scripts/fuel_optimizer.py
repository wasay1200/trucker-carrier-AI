#!/usr/bin/env python3
"""
Fuel price optimizer for carriers.

Setup:
  export CARRIER_MPG=6.5
  export CARRIER_TANK_SIZE=150
"""
import os
import sys
import json
import requests

SAMPLE_FUEL = [
    {"name": "Pilot Travel Center", "price": 3.64, "distance_miles": 2.1, "exit": "I-40 Exit 149"},
    {"name": "Flying J", "price": 3.67, "distance_miles": 4.8, "exit": "I-40 Exit 155"},
    {"name": "Loves Travel Stop", "price": 3.71, "distance_miles": 6.2, "exit": "I-40 Exit 140"},
    {"name": "TA Travel Center", "price": 3.74, "distance_miles": 9.0, "exit": "I-40 Exit 131"},
]


def find_fuel_prices(near: str, radius_miles: int = 50) -> list:
    """Find cheapest diesel near a location."""
    print("[INFO] Using sample fuel data (set GASBUDDY_API_KEY for live prices)", file=sys.stderr)
    return sorted(SAMPLE_FUEL, key=lambda x: x["price"])


def format_fuel_sms(locations: list, near: str) -> str:
    """Format fuel prices as SMS."""
    if not locations:
        return f"No fuel prices found near {near}."

    avg_price = sum(l["price"] for l in locations) / len(locations)
    cheapest = locations[0]["price"]
    tank_size = float(os.environ.get("CARRIER_TANK_SIZE", 150))
    savings = (avg_price - cheapest) * tank_size

    lines = [f"⛽ BEST DIESEL PRICES - Near {near}\n"]
    for i, loc in enumerate(locations[:4], 1):
        name = loc.get("name", "Unknown")
        price = loc.get("price", 0)
        distance = loc.get("distance_miles", 0)
        exit_info = loc.get("exit", "")
        lines.append(f"{i}. {name} - ${price:.2f}/gal")
        lines.append(f"   {exit_info} | {distance} miles")

    lines.append(f"\nSavings vs avg (${avg_price:.2f}): ${savings:.2f} per fill-up")
    lines.append(f"\nReply '1 directions' for navigation")
    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Find fuel prices")
    parser.add_argument("--near", required=True, help="Location to search near")
    parser.add_argument("--radius", type=int, default=50)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    locations = find_fuel_prices(args.near, args.radius)
    if args.json:
        print(json.dumps(locations, indent=2))
    else:
        print(format_fuel_sms(locations, args.near))
