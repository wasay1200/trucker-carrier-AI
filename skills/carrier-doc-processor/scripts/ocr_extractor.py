#!/usr/bin/env python3
"""
OCR text extractor for freight documents.
PDF: Uses pdfplumber (best for digital PDFs)
Images: Uses pytesseract with Pillow
"""
import os
import sys
import json
from pathlib import Path
from typing import Optional

PDF_EXTENSION = ['.pdf']
IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.tiff', '.bmp', '.gif']


def extract_text(file_path: str) -> str:
    """Extract text from PDF or image file."""
    path = Path(file_path)
    ext = path.suffix.lower()
    
    if ext in PDF_EXTENSION:
        return _extract_pdf_text(path)
    elif ext in IMAGE_EXTENSIONS:
        return _extract_image_text(path)
    else:
        return f""


def _extract_pdf_text(path: Path) -> str:
    """Extract text from PDF using pdfplumber."""
    try:
        import pdfplumber
        text_parts = []
        with pdfplumber.open(str(path)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n".join(text_parts)
    except ImportError:
        print("[ERROR] pdfplumber not installed. Run: pip3 install pdfplumber", file=sys.stderr)
        return ""
    except Exception as e:
        print(f"[ERROR] PDF extraction failed: {e}", file=sys.stderr)
        return ""


def _extract_image_text(path: Path) -> str:
    """Extract text from image using pytesseract."""
    try:
        from PIL import Image
        import pytesseract
        
        image = Image.open(str(path))
        # Preprocess for better OCR
        image = image.convert('L')  # Grayscale
        text = pytesseract.image_to_string(image)
        return text
    except ImportError:
        print("[ERROR] pytesseract or Pillow not installed. Run: pip3 install pytesseract Pillow", file=sys.stderr)
        print("[INFO] Also need tesseract binary: brew install tesseract (Mac) or apt-get install tesseract-ocr (Linux)", file=sys.stderr)
        return ""
    except Exception as e:
        print(f"[ERROR] Image OCR failed: {e}", file=sys.stderr)
        return ""


def extract_pod_data(text: str) -> dict:
    """Extract POD-specific fields from text."""
    import re
    
    data = {
        "delivery_date": None,
        "delivery_time": None,
        "receiver_name": None,
        "receiver_signature": False,
        "units_received": None,
        "exceptions": None,
        "notes": None
    }
    
    text_lower = text.lower()
    
    # Date patterns
    date_patterns = [
        r"(?:date|delivered|received)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})",
        r"(\w+ \d{1,2},? \d{4})",
        r"(\d{1,2}/\d{1,2}/\d{4})"
    ]
    for p in date_patterns:
        m = re.search(p, text, re.IGNORECASE)
        if m:
            data["delivery_date"] = m.group(1)
            break
    
    # Time patterns
    time_patterns = [
        r"(?:time|at)[:\s]+(\d{1,2}:\d{2}\s*[APap][Mm]?)",
        r"(\d{1,2}:\d{2}\s*[APap][Mm])"
    ]
    for p in time_patterns:
        m = re.search(p, text, re.IGNORECASE)
        if m:
            data["delivery_time"] = m.group(1)
            break
    
    # Receiver name
    receiver_patterns = [
        r"(?:received by|receiver|signed by)[:\s]+([A-Z][a-zA-Z\s\.]{2,30})",
        r"(?:signature)[:\s]+([A-Z][a-zA-Z\s\.]{2,30})"
    ]
    for p in receiver_patterns:
        m = re.search(p, text)
        if m:
            data["receiver_name"] = m.group(1).strip()
            data["receiver_signature"] = True
            break
    
    # Units
    units_pattern = r"(\d+)\s*(?:pallets?|skids?|pieces?|pcs?|units?|pallets?\s*received)"
    m = re.search(units_pattern, text_lower)
    if m:
        data["units_received"] = m.group(1)
    
    # Exceptions/damage
    if any(word in text_lower for word in ['exception', 'damage', 'damaged', 'shortage', 'short']):
        data["exceptions"] = "EXCEPTIONS NOTED - Review document"
    else:
        data["exceptions"] = "None noted"
    
    return data


def extract_bol_data(text: str) -> dict:
    """Extract BOL-specific fields from text."""
    import re
    
    data = {
        "bol_number": None,
        "shipper": None,
        "consignee": None,
        "pickup_date": None,
        "pickup_time": None,
        "commodity": None,
        "weight": None,
        "units": None,
        "special_instructions": None
    }
    
    text_lower = text.lower()
    
    # BOL Number
    bol_pattern = r"(?:bol|bill|booking)[#\s:]*([A-Z0-9-]{5,20})"
    m = re.search(bol_pattern, text, re.IGNORECASE)
    if m:
        data["bol_number"] = m.group(1)
    
    # Shipper/Consignee
    shipper_pattern = r"(?:shipper|from|ship from)[:\s\n]+([A-Z][^\n]{5,50})"
    consignee_pattern = r"(?:consignee|to|deliver to|ship to)[:\s\n]+([A-Z][^\n]{5,50})"
    
    for p in [shipper_pattern]:
        m = re.search(p, text)
        if m:
            data["shipper"] = m.group(1).strip()[:50]
            break
    
    for p in [consignee_pattern]:
        m = re.search(p, text)
        if m:
            data["consignee"] = m.group(1).strip()[:50]
            break
    
    # Weight
    weight_pattern = r"(\d[\d,]*)\s*(?:lbs?|pounds?|weight)"
    m = re.search(weight_pattern, text_lower)
    if m:
        data["weight"] = m.group(1).replace(',', '')
    
    # Units
    units_pattern = r"(\d+)\s*(?:pallets?|skids?|units?|pieces?)"
    m = re.search(units_pattern, text_lower)
    if m:
        data["units"] = m.group(1)
    
    return data


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="OCR extract text from freight document")
    parser.add_argument("--file", required=True, help="PDF or image file path")
    parser.add_argument("--type", choices=["POD", "BOL", "auto"], default="auto", help="Document type")
    parser.add_argument("--json", action="store_true", help="JSON output")
    args = parser.parse_args()
    
    print(f"Extracting from: {args.file}")
    text = extract_text(args.file)
    
    if args.json:
        doc_type = args.type
        if doc_type == "auto":
            # Quick detect
            from doc_detector import detect_document_type
            doc_type = detect_document_type(args.file, text).get("doc_type", "UNKNOWN")
        
        if doc_type == "POD":
            result = extract_pod_data(text)
        elif doc_type == "BOL":
            result = extract_bol_data(text)
        else:
            result = {"text": text[:2000]}  # Truncate for JSON
        
        print(json.dumps(result, indent=2))
    else:
        print("=" * 50)
        print(text[:2000])  # Show first 2000 chars
        print("=" * 50)
        print(f"Total length: {len(text)} characters")
