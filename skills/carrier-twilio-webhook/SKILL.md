---
name: carrier-twilio-webhook
description: Receive and route SMS/iMessage commands from the carrier to the appropriate skill. Handles all inbound text commands and routes them to load scanner, negotiation, tracking, etc. Core infrastructure skill that runs the webhook server. Triggered by system setup, onboarding, or when configuring a new carrier's phone number.
---

# Carrier Twilio Webhook

SMS/iMessage interface for the carrier AI. Receives text commands and routes them to the appropriate skill (load scanning, negotiation, tracking, etc.).

## Setup

```bash
export TWILIO_ACCOUNT_SID=xxx
export TWILIO_AUTH_TOKEN=xxx
export TWILIO_PHONE_NUMBER=+15551234567  # Carrier's assigned number
export CARRIER_PHONE=+15559876543        # Carrier's personal number
```

## Start Webhook Server

```bash
cd skills/carrier-twilio-webhook/scripts
python3 webhook_server.py --port 8080
```

## Command Routing

| Command Pattern | Routed To |
|----------------|-----------|
| `find loads *` | carrier-load-scanner |
| `book load *` | carrier-load-scanner |
| `set floor rate *` | carrier-negotiation |
| `counter offer *` | carrier-negotiation |
| `what's my break-even` | carrier-cost-calculator |
| `start tracking *` | carrier-gps-tracking |
| `arrived at *` | carrier-gps-tracking |
| `send POD *` | carrier-doc-processor |
| `find parking *` | carrier-parking-fuel |
| `fuel price *` | carrier-parking-fuel |
| `check my hours` | carrier-compliance-hos |
| `broker insights` | carrier-broker-relations |
