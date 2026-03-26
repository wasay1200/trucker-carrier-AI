---
name: carrier-route-optimizer
description: Find optimal triangular and round-trip routes to maximize total earnings and minimize deadhead miles. Compares one-way vs multi-stop routes. Use when a carrier wants to plan a route, find backhaul loads, minimize empty miles, or optimize a trip. Triggered by "find round trip loads", "optimize my route", "find backhaul", "minimize deadhead", "triangular route".
---

# Carrier Route Optimizer

Finds triangular and multi-stop routes that maximize total earnings vs simple one-way loads. Minimizes deadhead (empty) miles.

## Setup

```bash
export DAT_CLIENT_ID=xxx
export DAT_CLIENT_SECRET=xxx
export TRUCKSTOP_API_KEY=xxx
export CARRIER_HOME_BASE="Dallas, TX"
```

## Usage

```bash
cd skills/carrier-route-optimizer/scripts

# Find optimal round-trip from home
python3 route_optimizer.py --from "Dallas, TX" --round-trip

# Find triangular route
python3 route_optimizer.py --from "Dallas, TX" --to "Chicago, IL" --find-backhaul

# Compare one-way vs round trip
python3 route_optimizer.py --compare --from "Dallas, TX" --to "Chicago, IL" --rate 3450
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `find round trip loads from [city]` | Round trip optimization |
| `find backhaul from [city]` | Load back home |
| `triangular route [origin]` | 3-stop route |
| `minimize deadhead from [city]` | Minimize empty miles |
| `optimize route home` | Best route to home base |

## Example SMS Output

```
🗺️ ROUTE OPTIMIZATION

Option A: One-Way
Dallas → Chicago ($3,450 | $3.75/mi)
Total: $3,450 | Deadhead home: 920mi

Option B: Round Trip ✅ RECOMMENDED
Dallas → Chicago ($3,450)
→ Chicago → New York ($4,200)
→ New York → Dallas ($3,800)
Total: $11,450 (+$8,000 vs one-way)
Deadhead: 0 miles

Option C: Triangle
Dallas → Chicago ($3,450)
→ Chicago → Houston ($2,800)
→ Houston → Dallas ($1,200)
Total: $7,450 | Less profitable

💡 Best: Round Trip | Extra: $8,000
Reply 'book route B' to start booking
```
