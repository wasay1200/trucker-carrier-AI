---
name: carrier-compliance-hos
description: Monitor Hours of Service (HOS), alert on approaching limits, track document expirations (insurance, MC authority, licenses). Use when a carrier wants HOS tracking, compliance reminders, or expiration alerts. Triggered by "check my HOS", "how many hours left", "upcoming renewals", "compliance check", "34 hour reset".
---

# Carrier Compliance & HOS Monitor

Tracks Hours of Service from ELD integration or manual input. Alerts on approaching limits and tracks all compliance document expirations.

## Setup

```bash
# ELD Integration (pick one)
export SAMSARA_API_KEY=xxx
export KEEPTRUCKIN_API_KEY=xxx
export MOTIVE_API_KEY=xxx

# Manual HOS tracking
export HOS_HOURS_REMAINING=8.5
export HOS_RESET_DATE=2025-12-20
```

## Usage

```bash
cd skills/carrier-compliance-hos/scripts

# Check HOS status
python3 hos_monitor.py --status

# Log manual HOS entry
python3 hos_monitor.py --log-hours 7.5 --date today

# Check upcoming expirations
python3 compliance_checker.py --expirations

# Add document expiration
python3 compliance_checker.py --add-doc "Liability Insurance" "2026-06-30"
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `check my hours` | HOS status |
| `how many hours left` | Remaining drive time |
| `34 hour reset status` | Reset eligibility |
| `upcoming renewals` | Expiring documents |
| `add renewal [doc] [date]` | Track expiration |

## ELD Integrations

| Provider | Status |
|----------|--------|
| Samsara | Supported |
| KeepTruckin | Supported |
| Motive | Supported |
| Geotab | Supported |
| Manual input | Always available |

## Example SMS Output

```
⏱️ HOS STATUS

Drive time remaining: 6.5 hours
On-duty remaining: 9.5 hours
14-hour window: 9.5 hours left

Next 34-hr reset eligible: Tomorrow 6am

⚠️ UPCOMING EXPIRATIONS:
• Liability Insurance: 45 days (Feb 20)
• Annual DOT Inspection: 62 days (Mar 8)
• IFTA License: 90 days (Apr 5)

Text 'renewal details [doc]' for more info
```
