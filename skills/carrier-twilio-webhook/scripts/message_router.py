#!/usr/bin/env python3
"""
Universal Messaging Router - Handles SMS, iMessage, and LoopMessage.
Routes to best channel automatically:
- LoopMessage iMessage (if available and configured)
- Twilio SMS (fallback)
"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from send_sms import send_sms
from loopmessage import send_imessage, check_imessage_availability


def send_message(to_number: str, message: str, prefer_imessage: bool = True) -> dict:
    """
    Send message via best available channel.
    
    Priority:
    1. LoopMessage iMessage (if configured and recipient has iMessage)
    2. Twilio SMS (fallback)
    """
    has_loopmessage = bool(os.environ.get("LOOPMESSAGE_API_KEY"))
    
    if prefer_imessage and has_loopmessage:
        # Try LoopMessage first (auto-falls back to SMS)
        result = send_imessage(to_number, message)
        if result.get("success"):
            return result
    
    # Fallback to Twilio SMS
    return send_sms(to_number, message)


def smart_send(to_number: str, message: str) -> dict:
    """
    Smart send - checks recipient capabilities first, then chooses channel.
    """
    has_loopmessage = bool(os.environ.get("LOOPMESSAGE_API_KEY"))
    
    if has_loopmessage:
        # Check if recipient has iMessage
        check = check_imessage_availability(to_number)
        
        if check.get("has_imessage"):
            # Send iMessage
            result = send_imessage(to_number, message)
            result["chosen_channel"] = "imessage"
            return result
        else:
            # Send SMS
            result = send_sms(to_number, message)
            result["chosen_channel"] = "sms"
            result["reason"] = "Recipient not on iMessage"
            return result
    
    # No LoopMessage configured, use Twilio
    result = send_sms(to_number, message)
    result["chosen_channel"] = "sms"
    return result


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Universal messaging router")
    parser.add_argument("--to", required=True, help="Recipient phone number")
    parser.add_argument("--message", "-m", required=True, help="Message text")
    parser.add_argument("--smart", action="store_true", help="Check recipient first, then choose channel")
    parser.add_argument("--imessage", action="store_true", help="Prefer iMessage if available")
    args = parser.parse_args()
    
    if args.smart:
        result = smart_send(args.to, args.message)
    else:
        result = send_message(args.to, args.message, prefer_imessage=args.imessage)
    
    channel = result.get("chosen_channel", result.get("channel", "unknown"))
    status = "✅" if result.get("success") else "❌"
    
    print(f"{status} Sent via {channel}")
    if result.get("reason"):
        print(f"   Reason: {result['reason']}")
    if result.get("message_id"):
        print(f"   ID: {result['message_id']}")
