## PART 2: CARRIER SKILLS (8 Core Workflows)

### SKILL 1: Multi-Load Board Scanner
**Status:** Planning

**Features:**
- Aggregate loads from DAT, Truckstop, CH Robinson, TQL
- Filter by rate/mile, lane, equipment
- Route optimization (triangular routing)
- Profitability calculation before booking

**Tools:**
- DAT API
- Truckstop API
- CH Robinson Load Board
- TQL Load Board

**Differentiator vs Bubba.ai:** Also serves brokers, cross-market network effects

---

### SKILL 2: Auto-Negotiation Engine
**Status:** Planning

**Features:**
- Set floor rate per lane
- Auto-counter broker offers
- Email negotiation (text-based)
- Human approval for booking

**Differentiator vs Bubba.ai:** Text-based (reviewable) vs voice (error-prone)

---

### SKILL 3: Real Cost Calculator
**Status:** Planning (Key Bubba.ai feature to copy)

**Features:**
- Parse fuel receipts from email
- Parse maintenance costs
- Calculate fixed vs variable costs
- Break-even analysis per lane
- Profit prediction before booking

**Tools:**
- Email parsing
- ELD integration (mileage)
- Fuel card APIs

**Example Output:**
```
Load: Dallas → Chicago ($3,450)
Your Costs: $1,200
Your Profit: $2,250 (65% margin)
Rate/mile: $2.88 | Break-even: $2.15 ✅
```

---

### SKILL 4: Route Optimizer
**Status:** Planning (Key Bubba.ai feature to copy)

**Features:**
- Find triangular routes vs one-way
- Minimize deadhead miles
- Calculate total trip revenue
- Consider HOS constraints

**Example:**
```
Option A: Dallas → Chicago ($3,450)
Option B: Dallas → Chicago ($3,450) 
         → Chicago → NY ($4,200)
         → NY → Dallas ($3,800)
Round trip: $11,450 vs $6,900 one-way
```

---

### SKILL 5: GPS Tracking & Geofencing
**Status:** Planning

**Features:**
- Auto-send tracking to brokers
- Geofence alerts (arrived/departed)
- Delay notifications
- Integration with broker tracking systems

**Tools:**
- Geotab API
- Samsara API
- KeepTruckin API
- Omnitracs API

---

### SKILL 6: Broker Relationship Manager
**Status:** Planning

**Features:**
- Track broker payment speed
- Rate broker experiences
- Identify best brokers
- Follow-up reminders for repeat business
- Flag slow payers

---

### SKILL 7: Parking & Fuel Optimizer
**Status:** Planning (Bubba.ai features)

**Features:**
- Find truck parking on route
- Show fuel prices along route
- Calculate optimal fuel stops
- Factor in amenities

**Tools:**
- Truckstop Parking API
- GasBuddy API
- Fleet card integrations

---

### SKILL 8: Compliance & HOS Monitoring
**Status:** Planning

**Features:**
- HOS tracking from ELD
- Violation alerts
- 34-hour reset reminders
- Insurance/authority renewals