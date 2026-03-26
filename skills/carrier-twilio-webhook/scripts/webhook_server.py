#!/usr/bin/env python3
"""
Twilio + LoopMessage Webhook Handler - Now with Smart Training Mode.

Supports:
- Twilio SMS webhooks
- LoopMessage iMessage webhooks  
- Per-client template learning
- Training mode for new documents
"""
import os
import sys
import json
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import parse_qs

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
sys.path.insert(0, str(Path(__file__).parent.parent.parent / "freight-load-scanner" / "scripts"))
sys.path.insert(0, str(Path(__file__).parent.parent.parent / "freight-template-learner" / "scripts"))

from fmcsa_vet import vet_carrier
from template_learner import suggest_training_mode, get_training_summary
from smart_processor import process_with_training, handle_correction_command

def get_client_id(phone_number: str) -> str:
    """Map phone number to client ID."""
    # In production, lookup from database
    # For now, use phone number hash or default
    return "default"

def route_command(phone_number: str, message: str, channel: str = "sms") -> str:
    """Route SMS command to appropriate skill."""
    client_id = get_client_id(phone_number)
    msg = message.lower().strip()
    
    # Handle training/correction commands
    if msg.startswith("correct ") or msg == "approve" or msg == "training":
        return handle_correction_command(client_id, message)
    
    # Main commands
    if msg.startswith('find loads') or msg.startswith('find load'):
        return _handle_find_loads(msg)
    
    elif 'vet mc' in msg or msg.startswith('mc#'):
        mc = msg.replace('vet mc', '').replace('mc#', '').replace('#', '').strip()
        return _handle_vet_carrier(mc)
    
    elif msg == 'check emails' or msg == 'emails':
        return _handle_check_emails()
    
    elif msg.startswith('process ') or msg.startswith('doc '):
        # Document processing with training
        return "📄 Send me the document image/PDF and I'll extract the data."
    
    elif msg == 'status':
        return _handle_status(client_id)
    
    elif msg == 'help' or msg == '?':
        return _handle_help()
    
    else:
        return f"I didn't understand: '{message}'\n\nText HELP for commands or send me a document to process."

def _handle_find_loads(msg: str) -> str:
    return """🚛 LOAD SEARCH

To search live loads, configure:
- DAT_CLIENT_ID
- DAT_CLIENT_SECRET

Example: find loads LA to NYC reefer
"""

def _handle_vet_carrier(mc_number: str) -> str:
    if not mc_number:
        return "Please provide MC number: vet MC#123456"
    try:
        result = vet_carrier(mc_number)
        status = result.get('vetting_status', 'UNKNOWN')
        carrier = result.get('carrier_info', {})
        emoji = {'PASS': '✅', 'WARN': '⚠️', 'FAIL': '❌'}.get(status, '❓')
        
        lines = [f"{emoji} MC#{mc_number} - {carrier.get('name', 'Unknown')}"]
        if carrier.get('safety_rating'):
            lines.append(f"Safety: {carrier['safety_rating']}")
        if result.get('reasons'):
            lines.append(f"\nNotes: {result['reasons'][0]}")
        
        return "\n".join(lines)
    except Exception as e:
        return f"❌ Error: {str(e)}"

def _handle_check_emails() -> str:
    return "📧 Email check - configure EMAIL_HOST to enable"

def _handle_status(client_id: str) -> str:
    return f"""📊 SYSTEM STATUS

✅ OpenClaw: Running
✅ {channel.title()}: Connected
🧠 Training: Active

Reply TRAINING for progress report
"""

def _handle_help() -> str:
    return """📱 FREIGHT AI COMMANDS

LOADS:
  find loads [origin] to [dest]

CARRIERS:
  vet MC#[number]

DOCUMENTS:
  Send PDF/image - auto-extract data
  correct [field] [value] - fix extraction
  approve - confirm correct

OTHER:
  status - System status
  training - Learning progress
  help - This message
"""

class WebhookHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass
    
    def do_POST(self):
        if self.path == '/webhook/sms':
            self._handle_twilio()
        elif self.path == '/webhook/imessage':
            self._handle_loopmessage()
        else:
            self.send_response(404)
            self.end_headers()
    
    def _handle_twilio(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode()
        data = parse_qs(body)
        
        from_number = data.get('From', [''])[0]
        message_body = data.get('Body', [''])[0]
        
        print(f"[Twilio] {from_number}: {message_body[:50]}")
        
        reply = route_command(from_number, message_body, "sms")
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/xml')
        self.end_headers()
        
        twiml = f'<?xml version="1.0"?><Response><Message>{reply}</Message></Response>'
        self.wfile.write(twiml.encode())
    
    def _handle_loopmessage(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode()
        
        try:
            data = json.loads(body)
            from_number = data.get('sender', '')
            message_body = data.get('message', '')
            
            print(f"[iMessage] {from_number}: {message_body[:50]}")
            
            reply = route_command(from_number, message_body, "imessage")
            
            # Send reply via LoopMessage
            self._send_loopmessage_reply(from_number, reply)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok"}).encode())
        except Exception as e:
            self.send_response(500)
            self.end_headers()
            self.wfile.write(json.dumps({"error": str(e)}).encode())
    
    def _send_loopmessage_reply(self, to_number: str, message: str):
        from loopmessage import send_imessage
        send_imessage(to_number, message)
    
    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({
                "status": "ok",
                "twilio": bool(os.environ.get("TWILIO_ACCOUNT_SID")),
                "loopmessage": bool(os.environ.get("LOOPMESSAGE_API_KEY")),
                "training": True
            }).encode())
        else:
            self.send_response(404)
            self.end_headers()

def run_server(port: int = 8080):
    server = HTTPServer(('0.0.0.0', port), WebhookHandler)
    print(f"📱 Webhook server on port {port}")
    print(f"   Features: SMS, iMessage, Smart Training")
    
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.shutdown()

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    run_server(args.port)
