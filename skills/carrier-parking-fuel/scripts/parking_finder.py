#!/usr/bin/env python3
"""
Truck parking finder for carriers.

Setup:
  export TRUCKSTOP_PARKING_API_KEY=xxx
"""
import os
import sys
import json
import requests
from datetime import datetime

# Sample data for demo
SAMPLE_PARKING = [
    {
        "name": "TA Travel Center",
        "location": "Joliet, IL",
        "distance_miles": 12,
        "spots_available": 45,
        "amenities": ["Showers", "Restaurant", "Scale", "WiFi"],
        "rating": 4.2,
        "price_per_night": 0,
    },
    {
        "name": "Petro Stopping Center",
        "location": "Elk Grove Village, IL",
        "distance_miles": 18,
        "spots_available": 62,
        "amenities": ["Showers", "Laundry", "WiFi", "Scale"],
        "rating": 4.0,
        "price_per_night": 0,
    },
    {
        "name": "Flying J Travel Center",
        "location": "Gary, IN",
        "distance_miles": 28,
        "spots_available": 30,
        "amenities": ["Showers", "Restaurant"],
        "rating": 3.8,
        "price_per_night": 0,
        "note": "Busy - arrive before 6pm"
    },
]


def find_parking(near: str, radius_miles: int = 25) -> list:
    """Find truck parking near a location."""
    api_key = os.environ.get("TRUCKSTOP_PARKING_API_KEY")

    if api_key:
        try:
            resp = requests.get(
                "https://api.truckstop.com/v2/parking",
                headers={"Authorization": f"Bearer {api_key}"},
                params={"location": near, "radius": radius_miles},
                timeout=10
            )
            data = resp.json()
            return data.get("locations", [])
        except Exception as e:
            print(f"[WARN] Parking API failed: {e}", file=sys.stderr)

    # Return sample data
    print("[INFO] Using sample parking data (set TRUCKSTOP_PARKING_API_KEY for live data)", file=sys.stderr)
    return SAMPLE_PARKING


def format_parking_sms(locations: list, near: str) -> str:
    """Format parking results as SMS."""
    if not locations:
        return f"No truck parking found near {near}. Try increasing search radius."

    lines = [f"🅿️ TRUCK PARKING - Near {near}\n"]
    for i, loc in enumerate(locations[:4], 1):
        name = loc.get("name", "Unknown")
        location = loc.get("location", "")
        distance = loc.get("distance_miles", 0)
        spots = loc.get("spots_available", 0)
        amenities = loc.get("amenities", [])
        rating = loc.get("rating", 0)
        note = loc.get("note", "")

        stars = "⭐" * min(int(rating), 5)
        warning = f"\n   ⚠️ {note}" if note else ""

        lines.append(f"{i}. {name} - {location}")
        lines.append(f"   {distance} miles | {spots} spots available")
        lines.append(f"   Amenities: {', '.join(amenities[:3])}")
        lines.append(f"   {stars} ({rating}/5){warning}")
        lines.append("")

    lines.append("Reply '[#] directions' | 'save [#] as favorite'")
    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Find truck parking")
    parser.add_argument("--near", required=True, help="Location to search near")
    parser.add_argument("--radius", type=int, default=25, help="Search radius (miles)")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    locations = find_parking(args.near, args.radius)
    if args.json:
        print(json.dumps(locations, indent=2))
    else:
        print(format_parking_sms(locations, args.near))
