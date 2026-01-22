"""
Configuration file for WhatsApp Auto-Responder
Customize your auto-responses here
"""

# Auto-response rules
# Add keywords and their corresponding responses
# The bot will check if any keyword appears in the incoming message
RESPONSE_RULES = {
    # Greetings
    'hi': 'Hello! Thanks for your message. How can I help you?',
    'hello': 'Hi there! How can I assist you today?',
    'hey': 'Hey! Thanks for reaching out. What can I do for you?',
    'good morning': 'Good morning! How may I help you today?',
    'good afternoon': 'Good afternoon! What can I assist you with?',
    'good evening': 'Good evening! How can I help?',

    # Help and support
    'help': 'I\'m an automated responder. Please leave your message and someone will get back to you soon!',
    'support': 'For support, please describe your issue and our team will assist you shortly.',
    'question': 'Please go ahead and ask your question. Someone will respond as soon as possible!',

    # Business inquiries
    'price': 'For pricing information, please visit our website or contact us during business hours.',
    'pricing': 'For detailed pricing, please check our website or wait for a team member to respond.',
    'cost': 'Cost information will be provided by our sales team. They\'ll get back to you soon!',
    'buy': 'Thank you for your interest! A sales representative will contact you shortly.',
    'purchase': 'Great! Someone from our sales team will reach out to you soon to help with your purchase.',

    # Status and tracking
    'status': 'Your request is being processed. We\'ll update you soon!',
    'order': 'For order information, please provide your order number and we\'ll check the status.',
    'delivery': 'For delivery updates, our support team will assist you shortly.',
    'tracking': 'Please share your tracking number and we\'ll look into it right away.',

    # Gratitude
    'thanks': 'You\'re welcome! Let me know if you need anything else.',
    'thank you': 'My pleasure! Feel free to reach out if you have more questions.',
    'appreciate': 'Glad I could help! Have a great day!',

    # Working hours
    'hours': 'Our business hours are Monday-Friday, 9 AM - 6 PM. Someone will respond during these hours.',
    'available': 'We\'re here to help! If this is outside business hours, we\'ll respond when we\'re back.',
    'open': 'We\'re available Monday through Friday, 9 AM to 6 PM. We\'ll get back to you soon!',

    # Default response (used when no keyword matches)
    'default': 'Thanks for your message! This is an automated response. Someone will get back to you shortly.'
}

# Bot settings
CHECK_INTERVAL = 5  # Seconds between checking for new messages
CHROME_PROFILE_PATH = None  # Set to './chrome_profile' to save login session

# Logging settings
LOG_FILE = 'whatsapp_responder.log'
LOG_LEVEL = 'INFO'  # Can be: DEBUG, INFO, WARNING, ERROR, CRITICAL
