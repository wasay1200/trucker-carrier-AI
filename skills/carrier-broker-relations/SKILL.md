---
name: carrier-broker-relations
description: Track broker payment speed, rate broker relationships, identify best brokers to work with, and manage follow-ups for repeat business. Use when a carrier wants to know which brokers pay fast, which to avoid, or wants a summary of their broker relationships. Triggered by "show broker insights", "which brokers pay fast", "flag slow payer", "broker history", "best brokers this month".
---

# Carrier Broker Relations Manager

Tracks all broker interactions, payment history, and helps carriers build relationships with the best-paying, fastest-paying brokers.

## Setup

```bash
export CARRIER_PHONE=+15551234567  # Receive alerts
```

## Usage

```bash
cd skills/carrier-broker-relations/scripts

# Show broker insights
python3 broker_tracker.py --insights

# Log payment received
python3 broker_tracker.py --paid "ABC Logistics" --load LOAD-001 --amount 3450 --days 18

# Flag slow payer
python3 broker_tracker.py --flag "XYZ Freight" --reason "42 days to pay"

# Follow up reminder
python3 broker_tracker.py --followup "ABC Logistics"
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `broker insights` | Top/worst brokers |
| `paid [broker] load [ID]` | Log payment received |
| `flag [broker] - [reason]` | Flag problematic broker |
| `best brokers this month` | Top payers |
| `follow up [broker]` | Send availability email |

## Example SMS Output

```
📊 BROKER INSIGHTS

🏆 Best Brokers (payment speed):
1. ABC Logistics - Avg 15 days | $48,200 total
2. FastTrack Freight - Avg 18 days | $32,100 total
3. Prime Shipping - Avg 21 days | $28,500 total

⚠️ Watch List:
• SlowPay Inc - Avg 47 days (industry avg: 28)
• Late Logistics - 2 disputed invoices

💡 Opportunity:
Haven't worked with ABC in 3 weeks.
They had high volume on your lanes.
Reply 'follow up ABC' to send availability
```
