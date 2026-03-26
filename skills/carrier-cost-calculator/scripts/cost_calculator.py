#!/usr/bin/env python3
"""
Real cost calculator for carriers.
Parses expenses from email receipts and calculates true profitability.

Setup:
  export CARRIER_FUEL_COST_PER_GALLON=3.80
  export CARRIER_MPG=6.5
  export CARRIER_FIXED_COSTS_MONTHLY=8000
  export CARRIER_VARIABLE_COST_PER_MILE=0.35
"""
import os
import sys
import json
from datetime import datetime


def calculate_break_even(miles_per_month: int = 10000) -> dict:
    """Calculate break-even rate per mile."""
    monthly_fixed = float(os.environ.get("CARRIER_FIXED_COSTS_MONTHLY", 8000))
    fuel_cost = float(os.environ.get("CARRIER_FUEL_COST_PER_GALLON", 3.80))
    mpg = float(os.environ.get("CARRIER_MPG", 6.5))
    variable_per_mile = float(os.environ.get("CARRIER_VARIABLE_COST_PER_MILE", 0.35))

    fuel_per_mile = fuel_cost / mpg
    fixed_per_mile = monthly_fixed / miles_per_month
    total_cost_per_mile = fuel_per_mile + variable_per_mile + fixed_per_mile

    return {
        "miles_per_month": miles_per_month,
        "monthly_fixed": monthly_fixed,
        "costs_per_mile": {
            "fuel": round(fuel_per_mile, 3),
            "maintenance": round(variable_per_mile, 3),
            "fixed": round(fixed_per_mile, 3),
            "total": round(total_cost_per_mile, 3)
        },
        "break_even_rpm": round(total_cost_per_mile, 2),
        "recommended_floor": round(total_cost_per_mile * 1.20, 2)  # 20% margin
    }


def analyze_load(rate: float, miles: int) -> dict:
    """Full profitability analysis for a specific load."""
    fuel_cost = float(os.environ.get("CARRIER_FUEL_COST_PER_GALLON", 3.80))
    mpg = float(os.environ.get("CARRIER_MPG", 6.5))
    monthly_fixed = float(os.environ.get("CARRIER_FIXED_COSTS_MONTHLY", 8000))
    variable_per_mile = float(os.environ.get("CARRIER_VARIABLE_COST_PER_MILE", 0.35))

    trip_days = max(1.0, miles / 500)
    daily_fixed = monthly_fixed / 20  # 20 working days/month

    fuel_gallons = miles / mpg
    fuel_cost_total = fuel_gallons * fuel_cost
    maintenance = miles * variable_per_mile
    fixed = daily_fixed * trip_days
    total_cost = fuel_cost_total + maintenance + fixed

    profit = rate - total_cost
    margin = (profit / rate * 100) if rate > 0 else 0

    be = calculate_break_even()
    above_be = (rate / max(miles, 1)) >= be["break_even_rpm"]

    return {
        "rate": rate,
        "miles": miles,
        "rate_per_mile": round(rate / max(miles, 1), 2),
        "trip_days": round(trip_days, 1),
        "fuel_gallons": round(fuel_gallons, 1),
        "costs": {
            "fuel": round(fuel_cost_total, 2),
            "maintenance": round(maintenance, 2),
            "fixed": round(fixed, 2),
            "total": round(total_cost, 2)
        },
        "profit": round(profit, 2),
        "margin_pct": round(margin, 1),
        "break_even_rpm": be["break_even_rpm"],
        "above_break_even": above_be
    }


def format_analysis_sms(result: dict, load_info: dict = None) -> str:
    """Format analysis as SMS."""
    status = "✅" if result["above_break_even"] else "⚠️"
    lines = ["💰 PROFITABILITY ANALYSIS"]
    if load_info:
        orig = load_info.get("origin", "?")
        dest = load_info.get("destination", "?")
        equip = load_info.get("equipment", "").replace("_", " ").title()
        lines.append(f"Load: {orig} → {dest} (${result['rate']:,.0f})")
        lines.append(f"{result['miles']} miles | {equip}")

    lines.append(f"\nYour Costs:")
    c = result["costs"]
    lines.append(f"  Fuel: ${c['fuel']:,.0f} ({result['fuel_gallons']} gal)")
    lines.append(f"  Maintenance: ${c['maintenance']:,.0f}")
    lines.append(f"  Fixed ({result['trip_days']} days): ${c['fixed']:,.0f}")
    lines.append(f"  Total: ${c['total']:,.0f}")
    lines.append(f"\nProfit: ${result['profit']:,.0f} ({result['margin_pct']}% margin)")
    lines.append(f"Rate/mile: ${result['rate_per_mile']:.2f}")
    lines.append(f"{status} Break-even: ${result['break_even_rpm']:.2f}/mi")
    return "\n".join(lines)


def format_break_even_sms(result: dict) -> str:
    """Format break-even as SMS."""
    c = result["costs_per_mile"]
    lines = [
        "📊 YOUR BREAK-EVEN ANALYSIS",
        f"Based on {result['miles_per_month']:,} miles/month",
        f"\nCost per mile:",
        f"  Fuel: ${c['fuel']:.2f}",
        f"  Maintenance: ${c['maintenance']:.2f}",
        f"  Fixed costs: ${c['fixed']:.2f}",
        f"  Total: ${c['total']:.2f}/mile",
        f"\n✅ Break-even: ${result['break_even_rpm']:.2f}/mile",
        f"💰 Recommended floor: ${result['recommended_floor']:.2f}/mile (20% margin)",
        f"\nText 'update fuel cost $X' to adjust"
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Carrier cost calculator")
    parser.add_argument("--break-even", action="store_true", help="Calculate break-even rate")
    parser.add_argument("--miles-per-month", type=int, default=10000)
    parser.add_argument("--load-rate", type=float, help="Load rate ($)")
    parser.add_argument("--miles", type=int, help="Trip miles")
    parser.add_argument("--json", action="store_true", help="JSON output")
    args = parser.parse_args()

    if args.break_even:
        result = calculate_break_even(args.miles_per_month)
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(format_break_even_sms(result))
    elif args.load_rate and args.miles:
        result = analyze_load(args.load_rate, args.miles)
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(format_analysis_sms(result))
    else:
        parser.print_help()
