#!/usr/bin/env python3
"""
Route optimizer for carriers.
Finds triangular and round-trip routes to maximize earnings.

Setup:
  export CARRIER_HOME_BASE="Dallas, TX"
  export DAT_CLIENT_ID=xxx
  export DAT_CLIENT_SECRET=xxx
"""
import os
import sys
import json
from datetime import datetime
from typing import Optional

CARRIER_HOME = os.environ.get("CARRIER_HOME_BASE", "Dallas, TX")

# Sample route data for demo
SAMPLE_LANES = {
    "dallas_chicago": {"rate": 3450, "miles": 920, "equipment": "dry_van"},
    "chicago_newyork": {"rate": 4200, "miles": 790, "equipment": "dry_van"},
    "newyork_dallas": {"rate": 3800, "miles": 1370, "equipment": "dry_van"},
    "chicago_houston": {"rate": 2800, "miles": 1090, "equipment": "dry_van"},
    "dallas_atlanta": {"rate": 2900, "miles": 780, "equipment": "dry_van"},
}


def find_round_trip(origin: str, destination: str,
                    outbound_rate: float = None,
                    outbound_miles: int = None) -> dict:
    """Find best return load from destination back to origin."""
    # In production: call load board API for loads dest→origin
    # For now return sample data
    return_rate = outbound_rate * 0.85 if outbound_rate else 3200
    return_miles = outbound_miles or 900

    total_earnings = (outbound_rate or 3450) + return_rate
    total_miles = (outbound_miles or 920) + return_miles
    avg_rpm = total_earnings / max(total_miles, 1)

    return {
        "route_type": "round_trip",
        "legs": [
            {"from": origin, "to": destination,
             "rate": outbound_rate or 3450, "miles": outbound_miles or 920},
            {"from": destination, "to": origin,
             "rate": return_rate, "miles": return_miles}
        ],
        "total_earnings": total_earnings,
        "total_miles": total_miles,
        "avg_rate_per_mile": round(avg_rpm, 2),
        "deadhead_miles": 0
    }


def find_triangular(origin: str, waypoint: str = None) -> dict:
    """Find triangular route: origin → A → B → origin."""
    # Simplified example - production would query load boards
    legs = [
        {"from": origin, "to": "Chicago, IL", "rate": 3450, "miles": 920},
        {"from": "Chicago, IL", "to": "New York, NY", "rate": 4200, "miles": 790},
        {"from": "New York, NY", "to": origin, "rate": 3800, "miles": 1370}
    ]

    total_earnings = sum(l["rate"] for l in legs)
    total_miles = sum(l["miles"] for l in legs)
    avg_rpm = total_earnings / max(total_miles, 1)

    return {
        "route_type": "triangular",
        "legs": legs,
        "total_earnings": total_earnings,
        "total_miles": total_miles,
        "avg_rate_per_mile": round(avg_rpm, 2),
        "deadhead_miles": 0
    }


def compare_routes(origin: str, destination: str,
                   one_way_rate: float, one_way_miles: int) -> dict:
    """Compare one-way vs round trip vs triangular routes."""
    one_way_rpm = one_way_rate / max(one_way_miles, 1)

    round_trip = find_round_trip(origin, destination, one_way_rate, one_way_miles)
    triangular = find_triangular(origin)

    routes = [
        {
            "name": "One-Way",
            "total_earnings": one_way_rate,
            "total_miles": one_way_miles + one_way_miles,  # includes deadhead home
            "avg_rpm": round(one_way_rpm, 2),
            "deadhead_miles": one_way_miles
        },
        {
            "name": "Round Trip",
            **round_trip
        },
        {
            "name": "Triangular",
            **triangular
        }
    ]

    # Sort by total earnings
    routes.sort(key=lambda x: x["total_earnings"], reverse=True)
    best = routes[0]

    return {
        "recommended": best["name"],
        "routes": routes,
        "extra_earnings_vs_one_way": best["total_earnings"] - one_way_rate
    }


def format_comparison_sms(comparison: dict, origin: str, dest: str) -> str:
    """Format route comparison as SMS."""
    lines = [f"🗺️ ROUTE OPTIMIZATION\n{origin} → {dest}\n"]

    for i, route in enumerate(comparison["routes"], 1):
        name = route["name"]
        earnings = route["total_earnings"]
        miles = route["total_miles"]
        rpm = route.get("avg_rpm", route.get("avg_rate_per_mile", 0))
        deadhead = route.get("deadhead_miles", 0)
        best_marker = " ✅ RECOMMENDED" if i == 1 else ""

        lines.append(f"Option {i}: {name}{best_marker}")
        legs = route.get("legs", [])
        for leg in legs:
            lines.append(f"  {leg['from']} → {leg['to']}: ${leg['rate']:,.0f}")
        lines.append(f"  Total: ${earnings:,.0f} | Avg: ${rpm:.2f}/mi")
        if deadhead > 0:
            lines.append(f"  ⚠️ Deadhead: {deadhead} empty miles")
        lines.append("")

    extra = comparison["extra_earnings_vs_one_way"]
    lines.append(f"💰 Best route earns +${extra:,.0f} vs one-way")
    lines.append(f"\nReply 'book route 1' to start booking")
    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Route optimizer")
    parser.add_argument("--from", dest="origin", required=True)
    parser.add_argument("--to", dest="dest")
    parser.add_argument("--rate", type=float, help="Known outbound rate")
    parser.add_argument("--miles", type=int, help="Known outbound miles")
    parser.add_argument("--round-trip", action="store_true")
    parser.add_argument("--compare", action="store_true")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.compare and args.dest and args.rate and args.miles:
        result = compare_routes(args.origin, args.dest, args.rate, args.miles)
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(format_comparison_sms(result, args.origin, args.dest))
    elif args.round_trip:
        result = find_round_trip(args.origin, args.dest, args.rate, args.miles)
        print(json.dumps(result, indent=2) if args.json else str(result))
    else:
        parser.print_help()
