# WhatsApp Auto-Responder Bot

A Python-based WhatsApp message auto-responder that uses Selenium and WhatsApp Web to automatically respond to incoming messages based on customizable keywords.

## Features

- 🤖 Automated message responses based on keywords
- ⚙️ Fully customizable response rules
- 📝 Comprehensive logging system
- 🔄 Continuous monitoring for new messages
- 💾 Optional session persistence (no need to scan QR code every time)
- 🎯 Smart message processing to avoid duplicate responses
- 📊 Real-time status updates in console

## Prerequisites

Before running the bot, ensure you have:

1. **Python 3.7 or higher** installed
2. **Google Chrome** browser installed
3. **ChromeDriver** (will be installed automatically via webdriver-manager)
4. **WhatsApp** account with phone access for QR code scanning

## Installation

1. **Clone or navigate to the repository:**
   ```bash
   cd /path/to/imagen-digital-deck
   ```

2. **Install required dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   Or install manually:
   ```bash
   pip install selenium>=4.15.0 webdriver-manager>=4.0.1
   ```

## Configuration

### Customize Auto-Responses

Edit the `config.py` file to customize your bot's responses:

```python
RESPONSE_RULES = {
    'hi': 'Hello! Thanks for your message. How can I help you?',
    'hello': 'Hi there! How can I assist you today?',
    'price': 'For pricing information, please visit our website.',
    'help': 'I\'m an automated responder. Someone will get back to you soon!',
    'default': 'Thanks for your message! Someone will get back to you shortly.'
}
```

**How it works:**
- The bot checks if any keyword (left side) appears in the incoming message
- If a match is found, it sends the corresponding response (right side)
- If no keywords match, the 'default' response is sent
- Keywords are case-insensitive

### Adjust Bot Settings

In `config.py`, you can also adjust:

```python
# How often to check for new messages (in seconds)
CHECK_INTERVAL = 5

# Save Chrome profile to avoid scanning QR code every time
CHROME_PROFILE_PATH = './chrome_profile'  # or None to disable

# Logging configuration
LOG_FILE = 'whatsapp_responder.log'
LOG_LEVEL = 'INFO'  # Options: DEBUG, INFO, WARNING, ERROR, CRITICAL
```

## Usage

### Basic Usage

1. **Run the bot:**
   ```bash
   python whatsapp_responder.py
   ```

2. **Scan QR Code:**
   - A Chrome window will open with WhatsApp Web
   - Scan the QR code with your phone (WhatsApp > Settings > Linked Devices > Link a Device)
   - Wait for the bot to confirm successful login

3. **Bot is Active:**
   - The bot will now monitor for incoming messages
   - When a message is received, it will automatically respond based on your rules
   - Watch the console for real-time updates

4. **Stop the bot:**
   - Press `Ctrl+C` in the terminal to stop the bot gracefully

### Advanced Usage

#### Save Login Session

To avoid scanning the QR code every time, enable session persistence:

```python
# In config.py
CHROME_PROFILE_PATH = './chrome_profile'
```

This saves your WhatsApp Web session in a local folder.

#### Custom Response Rules

You can create more sophisticated response rules:

```python
RESPONSE_RULES = {
    # Multi-word keywords
    'out of stock': 'We\'ll notify you when this item is back in stock!',

    # Business-specific responses
    'return policy': 'Our return policy allows returns within 30 days of purchase.',

    # Emergency responses
    'urgent': 'This is an automated response. For urgent matters, please call: +1234567890',

    # Default
    'default': 'Thanks for your message! Someone will get back to you shortly.'
}
```

#### Adjust Check Interval

For faster responses, decrease the check interval:

```python
# Check every 2 seconds (faster but uses more resources)
CHECK_INTERVAL = 2
```

For slower, resource-friendly operation:

```python
# Check every 10 seconds
CHECK_INTERVAL = 10
```

## How It Works

1. **Initialization:**
   - Opens Chrome browser with WhatsApp Web
   - Waits for user to scan QR code
   - Confirms successful login

2. **Monitoring Loop:**
   - Continuously checks for chats with unread messages
   - Clicks on each unread chat to open it

3. **Message Processing:**
   - Reads the latest incoming message
   - Checks message against keyword rules
   - Sends appropriate auto-response
   - Marks message as processed to avoid duplicates

4. **Response Selection:**
   - Scans message for matching keywords (case-insensitive)
   - Returns first matching response
   - Falls back to default response if no keywords match

## Logging

The bot creates detailed logs in `whatsapp_responder.log`:

- Successful logins
- Messages received and from whom
- Responses sent
- Any errors encountered

View logs in real-time:
```bash
tail -f whatsapp_responder.log
```

## Troubleshooting

### QR Code Timeout
**Problem:** QR code scan times out before you can scan it.

**Solution:** Increase timeout in the code, or restart the bot and scan faster.

### Chrome Driver Issues
**Problem:** Chrome driver not found or version mismatch.

**Solution:** The webdriver-manager package should handle this automatically. If issues persist:
```bash
pip install --upgrade webdriver-manager
```

### Messages Not Being Detected
**Problem:** Bot runs but doesn't respond to messages.

**Solutions:**
- Check if WhatsApp Web UI has changed (selectors may need updating)
- Ensure messages are truly "unread" in WhatsApp
- Check logs for specific errors
- Try decreasing CHECK_INTERVAL for faster detection

### Bot Responds Multiple Times
**Problem:** Same message gets multiple responses.

**Solution:** This shouldn't happen due to message tracking, but if it does:
- Restart the bot
- Clear the chrome_profile folder if using session persistence
- Check logs to identify the issue

### Chrome Window Closes Immediately
**Problem:** Chrome opens and closes right away.

**Solutions:**
- Check for errors in the terminal output
- Ensure Chrome is properly installed
- Try running without headless mode (already disabled by default)

## Limitations

- ⚠️ **WhatsApp Web Connection:** Requires your phone to be connected to the internet
- ⚠️ **Rate Limiting:** Sending too many messages too quickly may trigger WhatsApp's rate limits
- ⚠️ **Simple Pattern Matching:** Uses basic keyword matching, not AI/NLP
- ⚠️ **Desktop Required:** Must run on a computer with Chrome installed
- ⚠️ **Terms of Service:** Check WhatsApp's terms before using automation tools

## Best Practices

1. **Test First:** Test with a friend before using for business
2. **Clear Responses:** Make it clear your responses are automated
3. **Monitor Regularly:** Check logs and conversations to ensure quality
4. **Reasonable Intervals:** Don't set CHECK_INTERVAL too low (< 2 seconds)
5. **Backup Plan:** Have a human check messages regularly
6. **Privacy:** Don't log sensitive customer information
7. **Compliance:** Ensure compliance with local data protection laws

## Security Notes

- 🔒 Never share your WhatsApp credentials
- 🔒 Keep your Chrome profile folder private
- 🔒 Don't run the bot on shared/public computers
- 🔒 Use secure networks (avoid public WiFi)
- 🔒 Regularly update dependencies for security patches

## Example Use Cases

### Customer Support
```python
RESPONSE_RULES = {
    'help': 'Our support team is here for you! Please describe your issue.',
    'bug': 'Sorry to hear that! Please provide details and we\'ll investigate.',
    'default': 'Thank you for contacting support. A team member will assist you shortly.'
}
```

### Sales & Lead Generation
```python
RESPONSE_RULES = {
    'price': 'Great question! Our pricing starts at $X. A sales rep will contact you soon.',
    'demo': 'We\'d love to show you a demo! Someone will reach out within 24 hours.',
    'default': 'Thanks for your interest! A team member will get back to you shortly.'
}
```

### Appointment Booking
```python
RESPONSE_RULES = {
    'appointment': 'To book an appointment, please visit our website or call us.',
    'available': 'We have slots available this week! Someone will help you schedule.',
    'default': 'Thank you for reaching out! We\'ll confirm your appointment soon.'
}
```

### Out of Office
```python
RESPONSE_RULES = {
    'default': 'Thank you for your message! I\'m currently out of office and will respond when I return on [DATE].'
}
```

## Updates and Maintenance

WhatsApp Web's interface may change over time. If the bot stops working:

1. Check if WhatsApp Web has been updated
2. Update the CSS selectors in the code if needed
3. Update dependencies: `pip install --upgrade selenium webdriver-manager`

## Contributing

Feel free to customize and improve this bot for your needs! Common enhancements:

- Add AI/NLP for smarter responses
- Integrate with CRM systems
- Add scheduling (only respond during business hours)
- Support for media messages
- Message templates and variables
- Analytics and reporting

## License

This is a personal/educational project. Use responsibly and in accordance with WhatsApp's Terms of Service.

## Disclaimer

This bot is for educational and personal use. Use of automation tools with WhatsApp may violate their Terms of Service. Use at your own risk. The creators are not responsible for any account suspensions or issues arising from use of this tool.

---

**Happy Automating! 🚀**

For questions or issues, check the logs or review the code comments for detailed information.
