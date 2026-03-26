#!/usr/bin/env python3
"""
HOS (Hours of Service) monitor for carriers.
Integrates with ELD or accepts manual input.

Setup:
  export SAMSARA_API_KEY=xxx  (or other ELD)
  OR
  export HOS_HOURS_REMAINING=8.5
"""
import os
import sys
import json
from datetime import datetime, timedelta
from pathlib import Path

DATA_DIR = Path.home() / ".carrier-ai"
HOS_FILE = DATA_DIR / "hos_log.json"

SAMSARA_BASE = "https://api.samsara.com"


def get_hos_status() -> dict:
    """Get current HOS status from ELD or manual log."""
    # Try ELD first
    samsara_key = os.environ.get("SAMSARA_API_KEY")
    if samsara_key:
        try:
            import requests
            headers = {"Authorization": f"Bearer {samsara_key}"}
            resp = requests.get(f"{SAMSARA_BASE}/fleet/hos/logs", headers=headers, timeout=10)
            data = resp.json()
            # Parse Samsara HOS response
            if data.get("data"):
                hos = data["data"][0]
                return {
                    "source": "samsara",
                    "drive_remaining": hos.get("timeUntilBreak", 0) / 3600,
                    "on_duty_remaining": hos.get("remainingOnDutyTime", 0) / 3600,
                    "window_remaining": hos.get("remaining14HourWindowTime", 0) / 3600,
                    "current_duty_status": hos.get("currentDutyStatus", ""),
                    "violations": hos.get("violations", [])
                }
        except Exception as e:
            print(f"[WARN] ELD read failed: {e}", file=sys.stderr)

    # Fall back to manual/env
    drive = float(os.environ.get("HOS_HOURS_REMAINING", 8.5))
    return {
        "source": "manual",
        "drive_remaining": drive,
        "on_duty_remaining": min(drive + 2, 14),
        "window_remaining": 10,
        "current_duty_status": "driving",
        "violations": []
    }


def log_manual_hours(hours_driven: float, date: str = None):
    """Manually log hours driven."""
    DATA_DIR.mkdir(exist_ok=True)
    log = _load_hos_log()
    date_key = date or datetime.now().strftime("%Y-%m-%d")

    log.append({
        "date": date_key,
        "hours_driven": hours_driven,
        "logged_at": datetime.now().isoformat()
    })

    HOS_FILE.write_text(json.dumps(log[-30:], indent=2))  # Keep last 30 days
    print(f"✅ HOS logged: {hours_driven} hours on {date_key}")


def get_reset_status() -> dict:
    """Check 34-hour reset eligibility."""
    log = _load_hos_log()
    if not log:
        return {"eligible": True, "eligible_at": "Now"}

    # Check if 34 hours have passed since last drive
    last = sorted(log, key=lambda x: x["date"])[-1]
    last_date = datetime.strptime(last["date"], "%Y-%m-%d")
    hours_since = (datetime.now() - last_date).total_seconds() / 3600
    reset_hours_needed = 34

    eligible = hours_since >= reset_hours_needed
    if eligible:
        return {"eligible": True, "eligible_at": "Now"}
    else:
        hours_left = reset_hours_needed - hours_since
        eligible_at = datetime.now() + timedelta(hours=hours_left)
        return {
            "eligible": False,
            "eligible_at": eligible_at.strftime("%I:%M %p, %b %d"),
            "hours_remaining": round(hours_left, 1)
        }


def format_hos_sms(status: dict, reset: dict) -> str:
    """Format HOS status as SMS."""
    drive = status.get("drive_remaining", 0)
    on_duty = status.get("on_duty_remaining", 0)
    window = status.get("window_remaining", 0)

    warning = "⚠️" if drive < 2 else "✅"
    lines = [
        f"⏱️ HOS STATUS",
        f"\nDrive time remaining: {drive:.1f} hours {warning}",
        f"On-duty remaining: {on_duty:.1f} hours",
        f"14-hour window: {window:.1f} hours left"
    ]

    if reset["eligible"]:
        lines.append("\n✅ 34-hour reset: ELIGIBLE NOW")
    else:
        lines.append(f"\n34-hr reset eligible: {reset['eligible_at']}")
        lines.append(f"({reset.get('hours_remaining', 0):.1f} hours away)")

    if status.get("violations"):
        lines.append(f"\n⚠️ VIOLATIONS: {len(status['violations'])} active")

    lines.append("\nText 'update hours [X]' to log manually")
    return "\n".join(lines)


def _load_hos_log() -> list:
    if HOS_FILE.exists():
        try:
            return json.loads(HOS_FILE.read_text())
        except:
            pass
    return []


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="HOS monitor")
    parser.add_argument("--status", action="store_true")
    parser.add_argument("--log-hours", type=float, metavar="HOURS")
    parser.add_argument("--date", help="Date for log entry (YYYY-MM-DD)")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if args.status:
        status = get_hos_status()
        reset = get_reset_status()
        if args.json:
            print(json.dumps({"hos": status, "reset": reset}, indent=2))
        else:
            print(format_hos_sms(status, reset))
    elif args.log_hours:
        log_manual_hours(args.log_hours, args.date)
    else:
        parser.print_help()
