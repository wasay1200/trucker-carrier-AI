---
name: carrier-cost-calculator
description: Calculate real operating costs and profitability for a carrier by parsing fuel receipts, maintenance costs, and truck payments from email. Provides break-even analysis per lane and profit prediction before booking loads. Use when a carrier asks about costs, profitability, break-even rates, or wants to know if a load is worth taking. Triggered by "what's my break-even", "is this load profitable", "show my costs", "analyze load", "profitability calculator".
---

# Carrier Cost Calculator

Calculates true operating costs by parsing real expense data from carrier emails (fuel receipts, maintenance invoices, insurance). Gives accurate break-even rates and load profitability.

## Setup

```bash
export EMAIL_HOST=imap.yourdomain.com
export EMAIL_USER=driver@company.com
export EMAIL_PASS=app_password

# Or manually set costs
export CARRIER_FUEL_COST_PER_GALLON=3.80
export CARRIER_MPG=6.5
export CARRIER_FIXED_COSTS_MONTHLY=8000    # Truck payment + insurance + misc
export CARRIER_VARIABLE_COST_PER_MILE=0.35 # Maintenance, tires, oil
```

## Usage

```bash
cd skills/carrier-cost-calculator/scripts

# Calculate break-even rate
python3 cost_calculator.py --break-even --miles-per-month 10000

# Analyze a specific load
python3 cost_calculator.py --load-rate 3450 --miles 920

# Parse receipts from email
python3 expense_parser.py --months 3 --report
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `what's my break-even` | Calculate break-even rate/mile |
| `analyze load $[rate] [miles] miles` | Profitability for specific load |
| `show my costs this month` | Monthly expense breakdown |
| `update fuel cost $[price]` | Update fuel cost |

## Example SMS Output

```
💰 PROFITABILITY ANALYSIS
Load: Dallas → Chicago ($3,450)
920 miles | Dry Van

Your Costs:
  Fuel: $540 (142 gal @ $3.80)
  Maintenance: $322 ($0.35/mi)
  Fixed (2.1 days): $840
  Total: $1,702

Your Profit: $1,748 (50.7% margin)
Rate/mile: $3.75 | Cost/mile: $1.85
✅ Above your $2.15/mi break-even

Tip: Round trip via Chicago→NY adds $4,200
     Total profit would be $4,850 vs $1,748
```
