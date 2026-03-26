#!/usr/bin/env python3
"""
Broker relationship tracker for carriers.
Tracks payment history, rates brokers, identifies best relationships.
"""
import os
import sys
import json
from datetime import datetime, timedelta
from pathlib import Path

DATA_DIR = Path.home() / ".carrier-ai"
BROKERS_FILE = DATA_DIR / "brokers.json"


def log_payment(broker_name: str, load_id: str, amount: float, days_to_pay: int):
    """Log a payment received from a broker."""
    DATA_DIR.mkdir(exist_ok=True)
    brokers = _load_brokers()

    if broker_name not in brokers:
        brokers[broker_name] = {
            "name": broker_name, "loads": [], "flags": [],
            "total_earned": 0, "payment_days": []
        }

    brokers[broker_name]["loads"].append({
        "load_id": load_id, "amount": amount,
        "days_to_pay": days_to_pay,
        "paid_at": datetime.now().isoformat()
    })
    brokers[broker_name]["total_earned"] += amount
    brokers[broker_name]["payment_days"].append(days_to_pay)

    _save_brokers(brokers)
    avg = sum(brokers[broker_name]["payment_days"]) / len(brokers[broker_name]["payment_days"])
    print(f"✅ Payment logged: {broker_name} | ${amount:,.0f} | {days_to_pay} days")
    print(f"   Average for {broker_name}: {avg:.0f} days to pay")


def flag_broker(broker_name: str, reason: str):
    """Flag a broker as problematic."""
    brokers = _load_brokers()
    if broker_name not in brokers:
        brokers[broker_name] = {"name": broker_name, "loads": [], "flags": [],
                                 "total_earned": 0, "payment_days": []}

    brokers[broker_name]["flags"].append({
        "reason": reason,
        "flagged_at": datetime.now().isoformat()
    })
    _save_brokers(brokers)
    print(f"⚠️ Broker flagged: {broker_name} - {reason}")


def get_insights() -> dict:
    """Get broker insights: best, worst, opportunities."""
    brokers = _load_brokers()
    if not brokers:
        return {"best": [], "watch_list": [], "opportunities": []}

    ranked = []
    for name, data in brokers.items():
        avg_days = (sum(data["payment_days"]) / len(data["payment_days"])
                    if data["payment_days"] else 999)
        ranked.append({
            "name": name,
            "avg_days_to_pay": round(avg_days, 1),
            "total_earned": data["total_earned"],
            "load_count": len(data["loads"]),
            "flags": data.get("flags", [])
        })

    ranked.sort(key=lambda x: x["avg_days_to_pay"])
    best = [r for r in ranked if r["avg_days_to_pay"] <= 30 and not r["flags"]]
    watch = [r for r in ranked if r["avg_days_to_pay"] > 35 or r["flags"]]

    # Opportunities: brokers not worked with in 2+ weeks
    opportunities = []
    for name, data in brokers.items():
        if data["loads"]:
            last_load = max(data["loads"], key=lambda x: x["paid_at"])
            last_date = datetime.fromisoformat(last_load["paid_at"])
            days_since = (datetime.now() - last_date).days
            if days_since >= 14:
                opportunities.append({"name": name, "days_since": days_since})

    return {"best": best[:5], "watch_list": watch[:3], "opportunities": opportunities[:3]}


def format_insights_sms(insights: dict) -> str:
    """Format insights as SMS."""
    lines = ["📊 BROKER INSIGHTS\n"]

    if insights["best"]:
        lines.append("🏆 Best Brokers (payment speed):")
        for i, b in enumerate(insights["best"][:3], 1):
            lines.append(f"{i}. {b['name']} - Avg {b['avg_days_to_pay']} days | ${b['total_earned']:,.0f} total")
    else:
        lines.append("No broker data yet. Load payments to build history.")

    if insights["watch_list"]:
        lines.append("\n⚠️ Watch List:")
        for b in insights["watch_list"]:
            flag_reason = b["flags"][0]["reason"] if b["flags"] else f"Avg {b['avg_days_to_pay']} days"
            lines.append(f"• {b['name']} - {flag_reason}")

    if insights["opportunities"]:
        lines.append("\n💡 Opportunities:")
        for opp in insights["opportunities"]:
            lines.append(f"• {opp['name']} - {opp['days_since']} days since last load")
        lines.append(f"\nReply 'follow up [broker name]' to send availability")

    return "\n".join(lines)


def _load_brokers() -> dict:
    if BROKERS_FILE.exists():
        try:
            return json.loads(BROKERS_FILE.read_text())
        except:
            pass
    return {}


def _save_brokers(brokers: dict):
    DATA_DIR.mkdir(exist_ok=True)
    BROKERS_FILE.write_text(json.dumps(brokers, indent=2))


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Broker relationship tracker")
    parser.add_argument("--insights", action="store_true")
    parser.add_argument("--paid", metavar="BROKER_NAME")
    parser.add_argument("--load", metavar="LOAD_ID")
    parser.add_argument("--amount", type=float)
    parser.add_argument("--days", type=int, help="Days to pay")
    parser.add_argument("--flag", metavar="BROKER_NAME")
    parser.add_argument("--reason")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.insights:
        insights = get_insights()
        if args.json:
            print(json.dumps(insights, indent=2))
        else:
            print(format_insights_sms(insights))
    elif args.paid and args.load and args.amount and args.days:
        log_payment(args.paid, args.load, args.amount, args.days)
    elif args.flag and args.reason:
        flag_broker(args.flag, args.reason)
    else:
        parser.print_help()
