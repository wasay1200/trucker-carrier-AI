# Technical Assessment: Trucker AI Employee APIs

## Overview
This document maps the APIs and technical resources needed to build AI employee features for truckers/owner-operators.

---

## 1. Load Board APIs

### DAT Load Board API
**Status:** Available but limited (we already assessed this)
- **Endpoint:** Search for loads
- **Limitations:** 15-min delay, no multi-stop, no editing
- **Pricing:** Free with SIA
- **Use for:** Market rate intelligence, load availability

### Truckstop API
**Status:** Better option for truckers
- **Endpoints:** 
  - `POST /search/loads` - Search available loads
  - `POST /search/trucks` - Post truck availability
  - `GET /rates/booked/estimate` - Market rates
- **Authentication:** OAuth 2.0
- **Pricing:** Requires SIA (Systems Integration Agreement)
- **Contact:** tsi@truckstop.com

### 123Loadboard API
**Status:** Good alternative
- **Website:** https://www.123loadboard.com/api/
- **Features:** Load search, truck posting, rate data
- **Pricing:** Contact for enterprise API access

### DirectFreight API
**Status:** Popular with owner-operators
- **Website:** https://www.directfreight.com/api/
- **Features:** Load matching, alerts, rate data
- **Free tier available**

---

## 2. Rate & Market Data APIs

### DAT RateView API
**Status:** Industry standard for rate data
- **Features:** 
  - Real-time market rates by lane
  - Historical rate trends
  - Rate per mile calculations
- **Pricing:** Subscription-based (~$100-300/month)
- **Best for:** Rate benchmarking

### Truckstop Rate Insights API
**Status:** Available via Truckstop API
- **Endpoints:**
  - `POST /rates/booked/estimate` - Current market rate
  - `POST /rates/booked/trendline` - 4-week trends
  - `POST /rates/booked/history` - 36-month history
- **Pricing:** Included with Truckstop API access

### FreightWaves SONAR API
**Status:** Premium market intelligence
- **Website:** https://www.freightwaves.com/sonar-api
- **Features:** 
  - Tender rejection rates
  - Outbound/inbound volume
  - Predictive rate analytics
- **Pricing:** Enterprise (expensive)

---

## 3. Route Optimization APIs

### Google Maps Routes API
**Status:** Best for trucking routes
- **Features:**
  - Truck-specific routing (height, weight restrictions)
  - Toll calculations
  - Real-time traffic
- **Pricing:** Pay-per-use (~$5-10 per 1000 requests)
- **Endpoint:** `https://routes.googleapis.com/directions/v2:computeRoutes`

### Mapbox Directions API
**Status:** Good alternative
- **Features:** Custom routing profiles
- **Pricing:** Generous free tier (100K requests/month)
- **Truck routing:** Via profile parameters

### Trimble Maps (Formerly PC*MILER)
**Status:** Industry standard for trucking
- **Website:** https://developer.trimblemaps.com/
- **Features:**
  - Truck-specific routing
  - Fuel optimization
  - Hours of Service (HOS) compliance
  - Toll cost calculations
- **Pricing:** Contact for API pricing

### Route4Me API
**Status:** Good for multi-stop optimization
- **Website:** https://route4me.com/api/
- **Features:** Multi-stop route optimization
- **Pricing:** Pay-per-use model

---

## 4. Broker Credit & Payment APIs

### DAT Broker Credit API
**Status:** Essential for truckers
- **Features:**
  - Days-to-pay data
  - Credit scores for brokers
  - Payment history
- **Pricing:** Part of DAT subscription

### Truckstop Broker Credit API
**Status:** Via Truckstop API
- **Features:** Credit ratings, days-to-pay
- **Integration:** Combined with load search

### Ansonia Credit Data API
**Status:** Specialized freight credit
- **Website:** https://www.ansoniacreditdata.com/
- **Features:** Broker credit scores, payment history
- **Pricing:** Per-lookup or subscription

### FactorLoads / Apex Capital APIs
**Status:** For factoring integration
- **Features:** Quick pay options, invoice factoring
- **Note:** May require partnership

---

## 5. Fuel & Cost APIs

### GasBuddy API
**Status:** Real-time fuel prices
- **Features:** Location-based fuel prices
- **Pricing:** Free tier available

### FuelSurchargeIndex.org API
**Status:** DOE fuel surcharge data
- **Features:** Weekly national diesel prices
- **Pricing:** Free
- **Use for:** Calculating fuel surcharges

### Fleetio Fuel API
**Status:** Fleet management focused
- **Features:** Fuel cost tracking, IFTA reporting
- **Pricing:** Subscription

---

## 6. Compliance & Regulatory APIs

### FMCSA SAFER API
**Status:** Free government API
- **Website:** https://safer.fmcsa.dot.gov/
- **Features:**
  - Carrier authority status
  - Insurance verification
  - Safety ratings
  - Out-of-service history
- **Pricing:** FREE
- **Best for:** Quick carrier/broker verification

### FMCSA CDLIS API
**Status:** Driver license verification
- **Features:** CDL status, endorsements, violations
- **Access:** Requires registration

### Drivewyze API
**Status:** Bypass weigh stations
- **Website:** https://drivewyze.com/api/
- **Features:** Weigh station bypass, inspection notifications

---

## 7. Document & ELD APIs

### KeepTruckin (Motive) API
**Status:** Popular ELD provider
- **Features:**
  - HOS logs
  - Vehicle location
  - DVIR (inspection reports)
- **Pricing:** Requires partnership

### Samsara API
**Status:** Fleet management
- **Website:** https://developers.samsara.com/
- **Features:** GPS, HOS, vehicle diagnostics

### Geotab API
**Status:** Another major ELD
- **Website:** https://developers.geotab.com/
- **Features:** Fleet tracking, compliance

### DocuSign/eSignature APIs
**Status:** For rate confirmations
- **Features:** Digital signatures on documents
- **Use case:** Auto-send rate cons for signature

---

## 8. Weather & Road Conditions

### National Weather Service API
**Status:** Free government data
- **Website:** https://www.weather.gov/documentation/services-web-api
- **Features:** Forecasts, alerts, severe weather
- **Pricing:** FREE

### WeatherAPI.com
**Status:** Easy to use
- **Features:** Current + forecast, road conditions
- **Pricing:** Free tier (1M calls/month)

### HERE Traffic API
**Status:** Real-time traffic
- **Features:** Traffic flow, incidents, construction
- **Pricing:** Pay-per-use

---

## 9. Payment & Financial APIs

### Stripe API
**Status:** For quick pay features
- **Features:** Instant payments, invoicing
- **Use case:** Pay truckers instantly on delivery

### Plaid API
**Status:** Bank account verification
- **Features:** Connect trucker bank accounts for quick pay

### Relay Payments API
**Status:** Freight payments
- **Website:** https://www.relaypayments.com/
- **Features:** Digital payments for fuel, lumper, tolls

---

## 10. Communication APIs

### Twilio SMS API
**Status:** Already using for brokers
- **Same implementation:** Text-based interface
- **Pricing:** ~$0.0075 per message

### WhatsApp Business API
**Status:** Alternative to SMS
- **Features:** Rich media, higher engagement
- **Pricing:** Per-message pricing

### Telegram Bot API
**Status:** Free alternative
- **Pricing:** FREE
- **Features:** Good for file sharing (PODs, BOLs)

---

## Recommended Stack for MVP

### Phase 1 (Core Features)
1. **Truckstop API** - Load search, rate data
2. **FMCSA SAFER API** - Free broker/carrier verification
3. **Google Maps Routes API** - Basic routing
4. **Twilio SMS** - User interface
5. **WeatherAPI** - Free weather data

### Phase 2 (Enhancements)
6. **DAT RateView** - Better rate intelligence
7. **DAT/Truckstop Broker Credit** - Payment risk assessment
8. **Trimble Maps** - Professional truck routing
9. **ELD Integration** (KeepTruckin/Samsara) - HOS compliance

### Phase 3 (Advanced)
10. **FreightWaves SONAR** - Predictive analytics
11. **Relay Payments** - Instant pay features
12. **FactorLoads** - Factoring integration

---

## Technical Implementation Notes

### API Authentication Patterns
```javascript
// OAuth 2.0 (Truckstop, Samsara)
const token = await getOAuthToken(clientId, clientSecret);
const loads = await fetch('https://api.truckstop.com/v1/loads', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// API Key (FMCSA, WeatherAPI)
const data = await fetch(`https://api.fmcsa.dot.gov/carrier/${mcNumber}?api_key=${API_KEY}`);

// Basic Auth (Some legacy systems)
const auth = Buffer.from(`${username}:${password}`).toString('base64');
```

### Rate Limiting Considerations
- **FMCSA:** 1000 requests/hour (free tier)
- **Google Maps:** No hard limit, pay-per-use
- **Twilio:** 100 messages/second default
- **Truckstop:** Varies by contract

### Data Caching Strategy
- Cache FMCSA data (changes infrequently)
- Cache rate data (update every 15-30 min)
- Real-time for load searches

---

## Cost Estimates (Monthly)

| Service | Cost |
|---------|------|
| Truckstop API | Free (with SIA) |
| DAT RateView | $150-300 |
| Google Maps | $50-200 |
| Twilio SMS | $50-100 (per 100 active users) |
| WeatherAPI | Free tier |
| Trimble Maps | $200-500 |
| **Total (MVP)** | **$200-600/month** |
| **Total (Full)** | **$500-1,200/month** |

---

## Next Steps

1. **Apply for Truckstop SIA** (tsi@truckstop.com)
2. **Register for FMCSA API access** (free)
3. **Set up Google Cloud project** for Maps API
4. **Test integrations** in sandbox environments
5. **Build proof-of-concept** with free tier APIs first

---

*Document created: March 5, 2026*
*For: Freight Broker AI / Trucker AI Employee Project*
