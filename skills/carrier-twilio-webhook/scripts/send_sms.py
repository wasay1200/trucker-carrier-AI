#!/usr/bin/env python3
"""
Send SMS via Twilio API.
Used by skills to send responses back to brokers.
"""
import os
import sys
from pathlib import Path

def send_sms(to_number: str, message: str, from_number: str = None) -> dict:
    """Send SMS via Twilio."""
    account_sid = os.environ.get("TWILIO_ACCOUNT_SID")
    auth_token = os.environ.get("TWILIO_AUTH_TOKEN")
    from_number = from_number or os.environ.get("TWILIO_PHONE_NUMBER")
    
    if not all([account_sid, auth_token, from_number]):
        return {
            "success": False,
            "error": "Twilio credentials not configured",
            "setup": "Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER"
        }
    
    try:
        from twilio.rest import Client
        
        client = Client(account_sid, auth_token)
        
        msg = client.messages.create(
            body=message,
            from_=from_number,
            to=to_number
        )
        
        return {
            "success": True,
            "message_sid": msg.sid,
            "status": msg.status
        }
    
    except ImportError:
        return {
            "success": False,
            "error": "twilio library not installed. Run: pip3 install twilio"
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Send SMS via Twilio")
    parser.add_argument("--to", required=True, help="Destination phone number")
    parser.add_argument("--message", "-m", required=True, help="Message text")
    parser.add_argument("--from", dest="from_number", help="From phone number (optional)")
    args = parser.parse_args()
    
    result = send_sms(args.to, args.message, args.from_number)
    
    if result["success"]:
        print(f"✅ SMS sent: {result['message_sid']}")
    else:
        print(f"❌ Failed: {result['error']}")
