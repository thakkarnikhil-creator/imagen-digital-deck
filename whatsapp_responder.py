"""Simple WhatsApp message responder using Twilio's WhatsApp sandbox.

Set environment variables:
  TWILIO_ACCOUNT_SID
  TWILIO_AUTH_TOKEN
  TWILIO_WHATSAPP_NUMBER  (e.g. 'whatsapp:+14155238886')
  APP_PORT (optional, default 5000)

Point your Twilio WhatsApp webhook to: https://<your-domain>/whatsapp
"""

from __future__ import annotations

import os
from flask import Flask, request
from twilio.twiml.messaging_response import MessagingResponse

app = Flask(__name__)

DEFAULT_REPLY = "Thanks for your message! Reply with 'menu' to see options."


def build_reply(message: str) -> str:
    normalized = message.strip().lower()
    if normalized == "menu":
        return "Here are your options: 1) Hours 2) Location 3) Support"
    if normalized == "hours":
        return "We're open Mon-Fri, 9am-5pm."
    if normalized == "location":
        return "We are located at 123 Market Street."
    if normalized == "support":
        return "A support agent will reach out shortly."
    return DEFAULT_REPLY


@app.route("/whatsapp", methods=["POST"])
def whatsapp_webhook():
    incoming_msg = request.form.get("Body", "")
    response = MessagingResponse()
    response.message(build_reply(incoming_msg))
    return str(response)


if __name__ == "__main__":
    port = int(os.getenv("APP_PORT", "5000"))
    app.run(host="0.0.0.0", port=port)
