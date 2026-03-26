#!/usr/bin/env python3
"""
Compliance document expiration tracker for carriers.
Tracks insurance, authority, licenses, inspections.
"""
import os
import sys
import json
from datetime import datetime, timedelta
from pathlib import Path

DATA_DIR = Path.home() / ".carrier-ai"
DOCS_FILE = DATA_DIR / "compliance_docs.json"

DEFAULT_DOCS = [
    {"name": "Liability Insurance", "expires": None, "alert_days": 45},
    {"name": "Cargo Insurance", "expires": None, "alert_days": 45},
    {"name": "MC Authority", "expires": None, "alert_days": 60},
    {"name": "Annual DOT Inspection", "expires": None, "alert_days": 30},
    {"name": "IFTA License", "expires": None, "alert_days": 60},
    {"name": "CDL License", "expires": None, "alert_days": 90},
    {"name": "Medical Certificate", "expires": None, "alert_days": 30},
    {"name": "Registration/Title", "expires": None, "alert_days": 30},
]


def get_expirations() -> list:
    """Get all documents with expiration status."""
    docs = _load_docs()
    now = datetime.now()
    results = []

    for doc in docs:
        if not doc.get("expires"):
            continue
        try:
            expiry = datetime.strptime(doc["expires"], "%Y-%m-%d")
            days_left = (expiry - now).days
            alert_threshold = doc.get("alert_days", 30)

            results.append({
                "name": doc["name"],
                "expires": doc["expires"],
                "days_left": days_left,
                "status": "EXPIRED" if days_left < 0 else
                          "CRITICAL" if days_left < 14 else
                          "WARNING" if days_left < alert_threshold else "OK",
                "alert_threshold": alert_threshold
            })
        except:
            continue

    results.sort(key=lambda x: x["days_left"])
    return results


def add_document(name: str, expiry_date: str, alert_days: int = 30):
    """Add or update a document expiration."""
    docs = _load_docs()
    for doc in docs:
        if doc["name"].lower() == name.lower():
            doc["expires"] = expiry_date
            doc["alert_days"] = alert_days
            _save_docs(docs)
            print(f"✅ Updated: {name} expires {expiry_date}")
            return

    docs.append({"name": name, "expires": expiry_date, "alert_days": alert_days})
    _save_docs(docs)
    print(f"✅ Added: {name} expires {expiry_date}")


def format_expirations_sms(expirations: list) -> str:
    """Format expiration list as SMS."""
    if not expirations:
        return "No document expiration data. Text 'add renewal [doc name] [YYYY-MM-DD]' to track."

    expired = [d for d in expirations if d["status"] == "EXPIRED"]
    critical = [d for d in expirations if d["status"] == "CRITICAL"]
    warnings = [d for d in expirations if d["status"] == "WARNING"]
    ok = [d for d in expirations if d["status"] == "OK"]

    lines = ["📋 COMPLIANCE STATUS\n"]

    if expired:
        lines.append("🚨 EXPIRED:")
        for d in expired:
            lines.append(f"• {d['name']}: EXPIRED {abs(d['days_left'])} days ago!")

    if critical:
        lines.append("\n🔴 CRITICAL (< 14 days):")
        for d in critical:
            lines.append(f"• {d['name']}: {d['days_left']} days ({d['expires']})")

    if warnings:
        lines.append("\n⚠️ UPCOMING EXPIRATIONS:")
        for d in warnings[:3]:
            lines.append(f"• {d['name']}: {d['days_left']} days ({d['expires']})")

    if ok:
        lines.append(f"\n✅ {len(ok)} documents current")

    lines.append("\nText 'add renewal [doc] [date]' to track documents")
    return "\n".join(lines)


def _load_docs() -> list:
    if DOCS_FILE.exists():
        try:
            return json.loads(DOCS_FILE.read_text())
        except:
            pass
    return DEFAULT_DOCS.copy()


def _save_docs(docs: list):
    DATA_DIR.mkdir(exist_ok=True)
    DOCS_FILE.write_text(json.dumps(docs, indent=2))


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Compliance document tracker")
    parser.add_argument("--expirations", action="store_true")
    parser.add_argument("--add-doc", nargs=2, metavar=("NAME", "DATE"))
    parser.add_argument("--alert-days", type=int, default=30)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.expirations:
        docs = get_expirations()
        if args.json:
            print(json.dumps(docs, indent=2))
        else:
            print(format_expirations_sms(docs))
    elif args.add_doc:
        name, date = args.add_doc
        add_document(name, date, args.alert_days)
    else:
        parser.print_help()
