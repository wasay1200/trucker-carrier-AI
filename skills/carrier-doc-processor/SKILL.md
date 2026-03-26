---
name: carrier-doc-processor
description: OCR scan and process carrier documents - BOL at pickup, POD at delivery, lumper receipts, rate confirmations. Auto-send POD to broker and flag discrepancies. Use when a carrier needs to scan and submit a document, send a POD, process a BOL, or handle lumper receipts. Triggered by "send POD", "scan BOL", "upload document", "submit proof of delivery", "lumper receipt".
---

# Carrier Document Processor

Scans and processes carrier documents: BOL, POD, Rate Confirmations, Lumper Receipts. Extracts data via OCR and auto-sends to brokers.

## Setup

```bash
# OCR
pip3 install pytesseract pillow pdf2image

# Azure (optional, better accuracy)
export AZURE_DOCUMENT_INTELLIGENCE_KEY=xxx
export AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT=xxx
```

## Usage

```bash
cd skills/carrier-doc-processor/scripts

# Detect and process document
python3 doc_detector.py /path/to/document.pdf

# Extract POD data and send
python3 ocr_extractor.py /path/to/pod.pdf --type pod --load-id LOAD-001

# Process BOL at pickup
python3 ocr_extractor.py /path/to/bol.pdf --type bol
```

## Carrier Text Commands

| Command | Action |
|---------|--------|
| `send pod [load ID]` | Submit POD to broker |
| `scan BOL [load ID]` | Process BOL at pickup |
| `lumper receipt [load ID]` | Submit lumper receipt |
| `missing docs` | Loads needing POD |
| `resend pod [load ID]` | Re-send POD |

## Document Types

| Type | When | Auto-Action |
|------|------|-------------|
| BOL | At pickup | Extract load details, confirm quantities |
| POD | At delivery | Extract signature, confirm delivery |
| Rate Con | After booking | Extract rate, create load record |
| Lumper Receipt | At unloading | Extract amount, request reimbursement |
| Invoice | From broker | Match to load, track payment |

## Example SMS Output

```
✅ POD RECEIVED - Load #12345

Delivered: Dec 18, 2025 at 3:45pm
Receiver: J. Smith (signed)
Location: Chicago Warehouse, IL
Units: 24 pallets ✅ (matches BOL)
Exceptions: None

POD sent to broker: ABC Logistics
💰 Invoice ready. Reply 'invoice load 12345'
```
