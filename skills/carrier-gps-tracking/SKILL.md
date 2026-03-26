---
name: carrier-gps-tracking
description: Automate GPS tracking updates to brokers every 15 minutes and send geofence alerts when arriving/departing pickup and delivery locations. Use when a carrier needs to send tracking updates, report location to broker, or set up automatic check-ins. Triggered by "start tracking load", "send location update", "tracking update", "arrived at pickup", "geofence alert".
---

# Carrier GPS Tracking

Automates location tracking updates to brokers via email/text. Integrates with ELD/telematics for real GPS data or accepts manual location input.

## Setup

```bash
# ELD Integrations (pick one)
export SAMSARA_API_KEY=xxx
export GEOTAB_API_KEY=xxx
export KEEPTRUCKIN_API_KEY=xxx
export MOTIVE_API_KEY=xxx

# Tracking config
export TRACKING_INTERVAL_MINUTES=15
export GEOFENCE_RADIUS_MILES=2
```

## Usage

```bash
cd skills/carrier-gps-tracking/scripts

# Start tracking for a load
python3 tracking_manager.py --start LOAD-001

# Send manual update
python3 tracking_manager.py --update LOAD-001 --location "Chicago, IL" --eta "3pm"

# Mark arrived at pickup
python3 tracking_manager.py --arrived LOAD-001 --type pickup

# Send POD completion
python3 tracking_manager.py --delivered LOAD-001
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `start tracking load [ID]` | Begin automated tracking |
| `arrived at pickup [load ID]` | Send pickup arrival alert |
| `departed pickup [load ID]` | Send departure alert |
| `arrived at delivery [load ID]` | Send delivery arrival alert |
| `delivered load [ID]` | Mark as delivered, request POD |
| `eta [time] for load [ID]` | Send ETA update |
| `delay load [ID] - [reason]` | Report delay to broker |

## Tracking Integrations

| ELD Provider | API | Status |
|-------------|-----|--------|
| Samsara | Samsara API | Supported |
| Geotab | MyGeotab API | Supported |
| KeepTruckin | KT API | Supported |
| Motive | Motive API | Supported |
| Manual input | Text commands | Always available |

## Example Broker Notifications

```
[AUTO UPDATE] Load #12345 - ABC Logistics
Time: 2:30 PM Dec 18
Location: Gary, IN (I-90 E)
Miles remaining: 45
ETA: 3:15 PM ✅ On Schedule
```

```
[GEOFENCE ALERT] Load #12345
ARRIVED at DELIVERY: Chicago Warehouse
123 Industrial Blvd, Chicago IL
Time: 3:10 PM Dec 18
Driver: John Smith | (555) 123-4567
```
