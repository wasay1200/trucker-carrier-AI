# Load Board API Setup Guide

## DAT API
1. Register at https://developer.dat.com
2. Create an app, get Client ID + Client Secret
3. Set env vars: `DAT_CLIENT_ID`, `DAT_CLIENT_SECRET`
4. Docs: https://developer.dat.com/docs

## Truckstop API
1. Log in to your Truckstop account
2. Go to Account Settings → API Access
3. Request API key from account manager
4. Set env var: `TRUCKSTOP_API_KEY`

## 123Loadboard API
1. Register at https://www.123loadboard.com/api
2. Set env var: `LOADBOARD123_API_KEY`

## Carrier Environment Variables
```bash
export CARRIER_MIN_RATE_PER_MILE=2.15   # Your floor rate
export CARRIER_EQUIPMENT=dry_van         # Default equipment type
export CARRIER_HOME_BASE="Dallas, TX"    # Your home city
export CARRIER_FUEL_COST_PER_GALLON=3.80
export CARRIER_MPG=6.5
export CARRIER_FIXED_COSTS_MONTHLY=8000
export CARRIER_VARIABLE_COST_PER_MILE=0.35
```
