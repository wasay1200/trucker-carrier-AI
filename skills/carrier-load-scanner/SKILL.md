---
name: carrier-load-scanner
description: Scan DAT, Truckstop, CH Robinson, and TQL load boards for loads matching a carrier's lane preferences, equipment type, and minimum rate. Calculates estimated profitability for each load. Use when a carrier asks to find loads, check what's available on a lane, or wants load alerts. Triggered by "find loads", "scan DAT", "find reefer loads near me", "what loads are available", "show me loads from Dallas to Chicago".
---

# Carrier Load Scanner

Scans multiple load boards (DAT, Truckstop, CH Robinson, TQL) for loads matching carrier preferences. Calculates estimated profitability and delivers results via SMS.

## Setup

```bash
# DAT API (register at developer.dat.com)
export DAT_CLIENT_ID=your_client_id
export DAT_CLIENT_SECRET=your_client_secret

# Truckstop API (request via your Truckstop account)
export TRUCKSTOP_API_KEY=your_key

# Carrier profile
export CARRIER_MIN_RATE_PER_MILE=2.15
export CARRIER_EQUIPMENT=dry_van,reefer
export CARRIER_HOME_BASE="Dallas, TX"
```

## Usage

```bash
cd skills/carrier-load-scanner/scripts

# Search for loads
python3 load_scanner.py --origin "Dallas, TX" --dest "Chicago, IL" --equipment dry_van
python3 load_scanner.py --near "Dallas, TX" --radius 100  # loads near current location
python3 load_scanner.py --origin "Dallas, TX" --all-boards  # all load boards

# Check profitability
python3 profitability.py --load-id LOAD-001 --rate 3450 --miles 920
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `find loads from [origin] to [dest]` | Scan all load boards |
| `find [equipment] loads near me` | Loads near current location |
| `find loads paying over $[amount]/mile` | Filter by rate |
| `show load [number] details` | Full load details |
| `book load [number]` | Initiate booking |
| `set min rate $[amount]/mile` | Update floor rate |

## Example SMS Output

```
🚛 4 LOADS FOUND - Dallas → Chicago

1. $3,450 ($2.88/mi) - Dry Van | Pickup Dec 18
   Galaxy Electronics | 1,197 miles
   Profit est: $2,250 (65%) ✅
   Source: DAT

2. $3,200 ($2.67/mi) - Dry Van | Pickup Dec 19
   ABC Distribution | 1,197 miles
   Profit est: $1,980 (62%) ✅
   Source: Truckstop

3. $2,800 ($2.34/mi) - Reefer | Pickup Dec 18
   ⚠️ Below your $2.15/mi floor
   Profit est: $1,540 (55%) - Tight

💡 Route Tip: Load 1 → Chicago, then
   Chicago→NY ($4,200) → NY→Dallas ($3,800)
   Round trip: $11,450 | One-way: $6,650

Reply 'book 1' | 'details 2' | 'route tip'
```

## Load Board Integrations

| Board | Broker Use | Access Method |
|-------|-----------|---------------|
| DAT | Post + Search | OAuth2 API |
| Truckstop | Post + Search | API Key |
| CH Robinson | Search only | Web/API |
| TQL | Search only | Web/API |
| 123Loadboard | Search only | API Key |

## References

- See `references/api-setup.md` for load board API registration guides
