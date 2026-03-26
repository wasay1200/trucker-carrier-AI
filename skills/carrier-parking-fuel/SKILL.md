---
name: carrier-parking-fuel
description: Find truck parking near a location or along a route, and find the cheapest fuel prices on the route. Use when a carrier needs parking, wants to optimize fuel stops, or needs to find truck stops with amenities. Triggered by "find parking near me", "find parking in Chicago", "best fuel price near Dallas", "fuel stops on my route", "find truck stop".
---

# Carrier Parking & Fuel Optimizer

Finds truck parking and cheapest fuel along a carrier's route. Reduces fuel costs and eliminates time wasted searching for parking.

## Setup

```bash
# Optional API keys
export TRUCKSTOP_PARKING_API_KEY=xxx  # Truckstop parking data
export GASBUDDY_API_KEY=xxx           # Fuel prices
export CARRIER_MPG=6.5
export CARRIER_TANK_SIZE=150          # Gallons
```

## Usage

```bash
cd skills/carrier-parking-fuel/scripts

# Find parking
python3 parking_finder.py --near "Chicago, IL" --radius 25

# Find fuel prices
python3 fuel_optimizer.py --near "Albuquerque, NM" --radius 50

# Plan fuel stops for a route
python3 fuel_optimizer.py --route "Dallas, TX" "Chicago, IL" --mpg 6.5
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `find parking near [city]` | Truck parking locations |
| `find parking [miles] miles ahead` | Upcoming parking |
| `best fuel price near [city]` | Cheapest diesel |
| `fuel stops [origin] to [dest]` | Plan fuel stops on route |
| `save parking [location]` | Save favorite parking |

## Example SMS Output (Parking)

```
🅿️ TRUCK PARKING - Near Chicago, IL

1. TA Travel Center - Joliet, IL
   12 miles | 45 spots available
   Amenities: Showers, Restaurant, Scale
   ⭐⭐⭐⭐ (4.2/5)
   
2. Petro Chicago - Elk Grove Village
   18 miles | 62 spots available
   Amenities: Showers, Laundry, WiFi
   ⭐⭐⭐⭐ (4.0/5)

3. Flying J - Gary, IN
   28 miles | 30 spots (limited!)
   ⚠️ Busy - arrive before 6pm

Reply '1 directions' | 'save 1 as favorite'
```

## Example SMS Output (Fuel)

```
⛽ BEST DIESEL PRICES - Near Albuquerque, NM

1. Pilot Travel Center - $3.64/gal
   I-40 Exit 149 | 2.1 miles
   
2. Flying J - $3.67/gal
   I-40 Exit 155 | 4.8 miles
   
3. Loves Travel Stop - $3.71/gal
   I-40 Exit 140 | 6.2 miles

Savings vs avg ($3.89): $37.50 per fill-up

Reply '1 directions' for navigation
```
