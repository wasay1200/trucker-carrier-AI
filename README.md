# Trucker Carrier AI — Admin Setup Guide

This repo contains the AI ops stack for an owner-operator or small carrier. Clone it onto a VPS, fill the .env, connect their load board and ELD accounts, and they're live.

The driver interacts entirely via iMessage. No dashboards, no portals, no apps to learn.

---

## What This Does

HAUL monitors load boards for matches based on the driver's lane preferences, equipment, and rate floor. It calculates true net margin per load (fuel, tolls, deadhead), surfaces the best options via text, and handles everything up to the moment the driver says "book it."

---

## Prerequisites

- Ubuntu/Debian VPS (Hetzner, DigitalOcean, etc.)
- Python 3.10+
- Domain or public IP for webhook URL
- Sendblue account (one master account handles all drivers)
- Client's DAT and/or Truckstop API credentials

---

## 1. Clone the repo

```bash
git clone https://github.com/YOUR_ORG/trucker-carrier-AI.git /opt/carrier-ops
cd /opt/carrier-ops
```

## 2. Install dependencies

```bash
pip3 install flask requests gunicorn python-dateutil
```

## 3. Fill .env

```bash
cp .env.example .env
nano .env
```

Fill in:
- SENDBLUE_API_KEY + SENDBLUE_API_SECRET (your master account)
- SENDBLUE_FROM_NUMBER (this driver's dedicated line)
- DRIVER_NAME, MC_NUMBER, DOT_NUMBER
- DAT or Truckstop API keys (when available)

## 4. Fill USER.md

```bash
nano USER.md
```

Fill in the driver's equipment, home base, preferred lanes, rate floor, and fuel costs.

## 5. Provision the Sendblue line (if not done)

```bash
set -a && source .env && set +a
cd skills/sendblue-imessage/scripts
python3 sendblue_client.py --lines          # see existing numbers
python3 sendblue_client.py --provision --area-code 312
```

## 6. Register the webhook

```bash
python3 sendblue_client.py --webhook-add https://YOUR_DOMAIN/webhook
```

## 7. Start the webhook server

```bash
sudo cp skills/sendblue-imessage/references/carrier-sendblue.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now carrier-sendblue
sudo systemctl status carrier-sendblue
```

Add SSL: `sudo certbot --nginx -d YOUR_DOMAIN`

## 8. Test it

Text the driver's Sendblue number:
- `status` — system status, connected accounts
- `help` — command list
- `find loads` — manual load board scan (once load-board-scanner is live)

---

## Skills Reference

| Skill | Status | What It Does |
|-------|--------|-------------|
| sendblue-imessage | ✅ Built | Receive driver texts, run workflows, send responses |
| multi-load-board-scanner | 🔜 Waiting on DAT API | Scan DAT + Truckstop, filter by lane/rate/weight |
| real-cost-calculator | 🔜 Planned | True net margin: fuel + tolls + deadhead + depreciation |
| auto-negotiation-engine | 🔜 Planned | Counter-offer logic, walk-away thresholds |
| route-optimizer | 🔜 Planned | Deadhead minimization, HOS-aware routing, fuel stop planning |
| compliance-tracker | 🔜 Planned | HOS monitoring, inspection reminders, license renewals |
| invoice-factoring-bridge | 🔜 Planned | Submit invoices to factoring company, track payment status |
| broker-reputation | 🔜 Planned | Payment history lookups, broker vetting via Carrier411 / RMIS |

---

## Troubleshooting

**Texts not coming through:**
- Check `systemctl status carrier-sendblue`
- Check webhook: `python3 sendblue_client.py --webhook-list`
- Check logs: `cat ~/.carrier-ops/webhook_log.json | tail -20`

**Load board not scanning:**
- Confirm DAT_API_KEY or TRUCKSTOP_API_KEY is set in .env
- DAT requires a commercial API agreement — contact DAT sales
- Until API keys are live, load scan commands return advisory mode responses

---

## File Structure

```
trucker-carrier-AI/
├── AGENTS.md          ← agent instructions (read on every session)
├── SOUL.md            ← agent persona
├── IDENTITY.md        ← agent role definition
├── USER.md            ← driver profile (fill per client)
├── MEMORY.md          ← agent long-term memory
├── .env.example       ← env var template (copy to .env)
├── .env               ← actual secrets (not in git)
├── README.md          ← this file
├── INTEGRATIONS.md    ← integration architecture docs
├── skills-plan.md     ← full skill roadmap
├── memory/            ← daily logs
└── skills/
    └── sendblue-imessage/
```
