#!/usr/bin/env python3
"""
Load profitability calculator for carriers.
Calculates true cost and profit for any load using real carrier expense data.

Setup:
  export CARRIER_FUEL_COST_PER_GALLON=3.80
  export CARRIER_MPG=6.5
  export CARRIER_FIXED_COSTS_MONTHLY=8000   # truck payment, insurance, etc.
  export CARRIER_VARIABLE_COST_PER_MILE=0.35  # maintenance, tires, etc.
"""
import os
import sys
import json
from datetime import datetime


def calculate_profitability(rate: float, miles: int,
                             fuel_cost: float = None, mpg: float = None,
                             fixed_daily: float = None,
                             variable_per_mile: float = None) -> dict:
    """
    Calculate true profitability for a load.
    Returns detailed cost breakdown and profit.
    """
    # Defaults from env or sensible estimates
    fuel_cost = fuel_cost or float(os.environ.get("CARRIER_FUEL_COST_PER_GALLON", 3.80))
    mpg = mpg or float(os.environ.get("CARRIER_MPG", 6.5))
    monthly_fixed = float(os.environ.get("CARRIER_FIXED_COSTS_MONTHLY", 8000))
    variable_per_mile = variable_per_mile or float(os.environ.get("CARRIER_VARIABLE_COST_PER_MILE", 0.35))
    min_rpm = float(os.environ.get("CARRIER_MIN_RATE_PER_MILE", 2.00))

    # Fixed cost per day (assuming 20 working days/month, 500 miles/day)
    fixed_daily = monthly_fixed / 20
    # Estimate trip days (500 miles/day average)
    trip_days = max(1, miles / 500)
    fixed_cost = fixed_daily * trip_days

    # Variable costs
    fuel_gallons = miles / mpg
    fuel_total = fuel_gallons * fuel_cost
    maintenance = miles * variable_per_mile

    # Total cost
    total_cost = fuel_total + maintenance + fixed_cost
    profit = rate - total_cost
    profit_margin = (profit / rate * 100) if rate > 0 else 0
    rate_per_mile = rate / max(miles, 1)
    cost_per_mile = total_cost / max(miles, 1)

    return {
        "rate": rate,
        "miles": miles,
        "rate_per_mile": round(rate_per_mile, 2),
        "costs": {
            "fuel": round(fuel_total, 2),
            "maintenance": round(maintenance, 2),
            "fixed": round(fixed_cost, 2),
            "total": round(total_cost, 2)
        },
        "cost_per_mile": round(cost_per_mile, 2),
        "profit": round(profit, 2),
        "profit_margin_pct": round(profit_margin, 1),
        "break_even_rpm": round(min_rpm, 2),
        "above_break_even": rate_per_mile >= min_rpm,
        "trip_days_est": round(trip_days, 1),
        "fuel_gallons": round(fuel_gallons, 1),
        "calculated_at": datetime.now().isoformat()
    }


def format_profitability_sms(result: dict, load_info: dict = None) -> str:
    """Format profitability analysis as SMS."""
    origin = load_info.get("origin", "?") if load_info else "?"
    dest = load_info.get("destination", "?") if load_info else "?"
    broker = load_info.get("broker", "") if load_info else ""

    status = "✅" if result["above_break_even"] else "⚠️"
    lines = [f"💰 PROFITABILITY ANALYSIS"]
    if origin != "?":
        lines.append(f"Load: {origin} → {dest}")
    if broker:
        lines.append(f"Broker: {broker}")

    lines.append(f"\nRate: ${result['rate']:,.0f} (${result['rate_per_mile']:.2f}/mi)")
    lines.append(f"\nYour Costs:")
    lines.append(f"  Fuel: ${result['costs']['fuel']:,.0f}")
    lines.append(f"  Maintenance: ${result['costs']['maintenance']:,.0f}")
    lines.append(f"  Fixed (est.): ${result['costs']['fixed']:,.0f}")
    lines.append(f"  Total: ${result['costs']['total']:,.0f}")
    lines.append(f"\nProfit: ${result['profit']:,.0f} ({result['profit_margin_pct']}% margin)")
    lines.append(f"Cost/mile: ${result['cost_per_mile']:.2f}")
    lines.append(f"{status} Break-even: ${result['break_even_rpm']:.2f}/mi | Yours: ${result['rate_per_mile']:.2f}/mi")

    if not result["above_break_even"]:
        lines.append(f"\n⚠️ This load is below your break-even rate!")

    return "\n".join(lines)


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Calculate load profitability")
    parser.add_argument("--rate", type=float, required=True, help="Load rate ($)")
    parser.add_argument("--miles", type=int, required=True, help="Total miles")
    parser.add_argument("--load-id", help="Load ID for reference")
    parser.add_argument("--json", action="store_true", help="JSON output")
    args = parser.parse_args()

    result = calculate_profitability(args.rate, args.miles)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(format_profitability_sms(result))
