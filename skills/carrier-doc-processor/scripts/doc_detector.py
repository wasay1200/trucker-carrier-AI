#!/usr/bin/env python3
"""
Document detector - classify freight documents from files.
Supports PDFs and images (PNG, JPG).
Uses content + filename analysis.
"""
import sys
import json
import re
from pathlib import Path

# Document type patterns
DOC_PATTERNS = {
    "POD": {
        "filename_patterns": [
            r"pod", r"proof", r"delivery", r"delivered", r"receipt",
            r"signed", r"confirmation", r"drop.?off"
        ],
        "content_keywords": [
            "proof of delivery", "delivery receipt", "delivered",
            "receiver", "received by", "drop off", "delivery date",
            "time of delivery", "signed for", "signature"
        ]
    },
    "BOL": {
        "filename_patterns": [
            r"bol", r"bill of lading", r"bl", r"shipping.?doc", r"freight.?bill"
        ],
        "content_keywords": [
            "bill of lading", "shipper", "consignee", "freight bill",
            "bol number", "booking number", "terms and conditions",
            "declared value", "special instructions"
        ]
    },
    "RATE_CON": {
        "filename_patterns": [
            r"rate.?con", r"rate.?confirmation", r"confirmation", r"rc.?\d+"
        ],
        "content_keywords": [
            "rate confirmation", "agreed rate", "rate con",
            "payment terms", "accessorial", "fuel surcharge",
            "broker", "carrier", "mc number"
        ]
    },
    "INVOICE": {
        "filename_patterns": [
            r"invoice", r"inv", r"bill", r"billing", r"payment"
        ],
        "content_keywords": [
            "invoice", "amount due", "payment terms", "net 30",
            "please remit", "balance due", "invoice number",
            "accounts payable", "remittance"
        ]
    }
}


def detect_document_type(file_path: str, content_text: str = "") -> dict:
    """
    Detect document type from filename and content.
    Returns: {doc_type, confidence, signals}
    """
    path = Path(file_path)
    filename_lower = path.name.lower()
    text_lower = (content_text or "").lower()
    
    scores = {doc_type: 0 for doc_type in DOC_PATTERNS}
    signals = {doc_type: [] for doc_type in DOC_PATTERNS}
    
    for doc_type, patterns in DOC_PATTERNS.items():
        # Filename score
        for pattern in patterns["filename_patterns"]:
            if re.search(pattern, filename_lower, re.IGNORECASE):
                scores[doc_type] += 2
                signals[doc_type].append(f"filename:{pattern}")
        
        # Content score
        for keyword in patterns["content_keywords"]:
            if keyword in text_lower:
                scores[doc_type] += 1
                signals[doc_type].append(f"content:{keyword}")
    
    best_type = max(scores, key=scores.get)
    best_score = scores[best_type]
    
    if best_score == 0:
        return {
            "doc_type": "UNKNOWN",
            "confidence": "low",
            "score": 0,
            "signals": [],
            "file_path": str(file_path)
        }
    
    confidence = "high" if best_score >= 4 else "medium" if best_score >= 2 else "low"
    
    return {
        "doc_type": best_type,
        "confidence": confidence,
        "score": best_score,
        "signals": signals[best_type][:5],
        "file_path": str(file_path)
    }


def classify_attachment(filename: str) -> str:
    """Quick classify from filename only."""
    ext = Path(filename).suffix.lower()
    name_lower = filename.lower()
    
    for doc_type, patterns in DOC_PATTERNS.items():
        for pattern in patterns["filename_patterns"]:
            if re.search(pattern, name_lower, re.IGNORECASE):
                return doc_type
    
    # Extension fallback
    if ext in ['.pdf', '.png', '.jpg', '.jpeg']:
        return "ATTACHMENT"  # Unknown document type
    return "OTHER"


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Classify freight document")
    parser.add_argument("--file", required=True, help="Document file path")
    parser.add_argument("--content", default="", help="Extracted text content (optional)")
    parser.add_argument("--json", action="store_true", help="JSON output")
    args = parser.parse_args()
    
    result = detect_document_type(args.file, args.content)
    
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        type_emoji = {"POD": "📦", "BOL": "📋", "RATE_CON": "📄", "INVOICE": "💵", "UNKNOWN": "❓"}
        print(f"{type_emoji.get(result['doc_type'], '📄')} {result['doc_type']} (confidence: {result['confidence']})")
        print(f"   File: {result['file_path']}")
        if result['signals']:
            print(f"   Signals: {', '.join(result['signals'][:3])}")
