#!/usr/bin/env python3
"""
Example: Custom WhatsApp Bot Configuration
This shows how to create a bot with custom settings without modifying the main script
"""

from whatsapp_responder import WhatsAppResponder

# Define your custom response rules
CUSTOM_RULES = {
    # Business hours
    'hours': 'We are open Monday-Friday, 9 AM - 5 PM EST.',
    'closed': 'We are currently closed. We will respond when we reopen.',

    # Products
    'product': 'Check out our product catalog at www.example.com/products',
    'catalog': 'You can view our full catalog at www.example.com/catalog',

    # Shipping
    'shipping': 'We offer free shipping on orders over $50!',
    'delivery': 'Standard delivery takes 3-5 business days.',

    # Returns
    'return': 'Returns are accepted within 30 days of purchase.',
    'refund': 'Refunds are processed within 5-7 business days.',

    # Contact
    'phone': 'You can reach us at: +1 (555) 123-4567',
    'email': 'Email us at: support@example.com',

    # Emergencies
    'urgent': '⚠️ For urgent matters, please call us at: +1 (555) 123-4567',

    # Default
    'default': '👋 Thanks for contacting us! A team member will respond shortly.'
}


def main():
    """Run custom bot with custom rules"""
    print("\n" + "="*60)
    print("Custom WhatsApp Auto-Responder Bot")
    print("="*60)
    print("\nRunning with custom response rules")
    print("Press Ctrl+C to stop the bot at any time\n")

    # Create responder with custom rules
    bot = WhatsAppResponder(
        chrome_profile_path='./my_custom_profile',  # Custom profile location
        response_rules=CUSTOM_RULES  # Use our custom rules
    )

    try:
        # Run with custom check interval (every 3 seconds)
        bot.run(check_interval=3)
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")


if __name__ == "__main__":
    main()
