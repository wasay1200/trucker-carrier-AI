---
name: carrier-negotiation
description: Auto-negotiate freight rates with brokers via email. Sets floor rates per lane and sends counter-offers. Use when a carrier wants to negotiate a load rate, set minimum acceptable rates, or automate broker email responses. Triggered by "negotiate load", "counter offer", "set my floor rate", "auto-negotiate".
---

# Carrier Negotiation Engine

Automatically negotiates rates with brokers over email. Sets floor rates per lane, sends counter-offers, and notifies carrier of outcomes.

## Setup

```bash
export CARRIER_FLOOR_RATE=2.15          # Default min rate/mile
export EMAIL_HOST=imap.yourdomain.com
export EMAIL_USER=driver@company.com
export EMAIL_PASS=app_password
export TWILIO_ACCOUNT_SID=xxx
export TWILIO_AUTH_TOKEN=xxx
export CARRIER_PHONE=+15551234567
```

## Usage

```bash
cd skills/carrier-negotiation/scripts

# Check for broker emails and respond
python3 negotiation_engine.py --check

# Set floor rate for a lane
python3 negotiation_engine.py --set-floor "Dallas, TX" "Chicago, IL" 2.50

# Counter a specific offer
python3 negotiation_engine.py --counter LOAD-001 3200
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `set floor rate [lane] $[amount]` | Set min rate for lane |
| `counter offer load [ID] $[amount]` | Counter a specific offer |
| `auto-negotiate [broker] on/off` | Toggle auto-negotiation |
| `negotiation status` | Pending negotiations |

## Flow

1. Broker emails with load offer
2. Bot checks rate vs carrier floor
3. If above floor: notify carrier, await "book" command
4. If below floor: auto-counter with calculated rate + margin
5. Carrier approves or adjusts via text
6. Bot sends final confirmation to broker

## Example SMS Output

```
📧 RATE OFFER - ABC Logistics

Load: Dallas → Chicago, Dec 18
Dry Van | 920 miles
Their offer: $2,800 ($3.04/mi) ✅

Your floor: $2.15/mi (met)
Your profit est: $1,540 (55% margin)

Reply 'accept' to book
Reply 'counter $[amount]' to negotiate
Reply 'pass' to skip
```
