---
name: carrier-client-onboard
description: Onboard a new carrier client onto the AI platform. Collects carrier profile (equipment, lanes, home base, floor rates), sets up Twilio phone number, configures ELD integration, and deploys all carrier skills. Use when adding a new carrier client. Triggered by "onboard new carrier", "setup carrier account", "new carrier client".
---

# Carrier Client Onboard

Onboards new carrier clients: collects profile, provisions Twilio number, configures integrations, deploys skills.

## Usage

```bash
cd skills/carrier-client-onboard/scripts

# Start onboarding
python3 onboard_carrier.py --name "John Smith" --phone "+15551234567"

# Verify setup
python3 onboard_carrier.py --verify --phone "+15551234567"
```

## Onboarding Steps

1. Collect carrier profile (equipment, lanes, home base, floor rate)
2. Provision dedicated Twilio number
3. Configure email access (IMAP or Microsoft Graph)
4. Set up ELD integration (optional - Samsara, Geotab, etc.)
5. Configure load board access (DAT/Truckstop credentials)
6. Deploy all carrier skills to VPS
7. Send welcome text with number + quick start guide

## Carrier Profile Template

```json
{
  "name": "John Smith",
  "company": "Smith Trucking LLC",
  "mc_number": "MC123456",
  "phone": "+15551234567",
  "email": "john@smithtrucking.com",
  "home_base": "Dallas, TX",
  "equipment": ["dry_van"],
  "preferred_lanes": [
    {"origin": "Dallas, TX", "dest": "Chicago, IL"},
    {"origin": "Dallas, TX", "dest": "Atlanta, GA"}
  ],
  "floor_rate_per_mile": 2.15,
  "eld_provider": "samsara",
  "load_boards": ["dat", "truckstop"],
  "email_provider": "gmail"
}
```

## Welcome Text Sent to Carrier

```
🚛 Welcome to FreightAI!

Your AI assistant is ready. Text this number anytime:

Quick commands:
• "Find loads from Dallas to Chicago"
• "What's my break-even rate"
• "Find parking near me"
• "Check my hours"
• "Send POD for load [ID]"

Reply HELP anytime for full command list.
```
