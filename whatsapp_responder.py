#!/usr/bin/env python3
"""
WhatsApp Message Auto-Responder using Selenium and WhatsApp Web
This script monitors WhatsApp messages and sends automated responses
"""

import time
import logging
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException
from datetime import datetime

# Import configuration
try:
    from config import RESPONSE_RULES, CHECK_INTERVAL, CHROME_PROFILE_PATH, LOG_FILE, LOG_LEVEL
except ImportError:
    # Default configuration if config.py is not found
    RESPONSE_RULES = {
        'hi': 'Hello! Thanks for your message. How can I help you?',
        'hello': 'Hi there! How can I assist you today?',
        'help': 'I\'m an automated responder. Please leave your message and someone will get back to you soon!',
        'default': 'Thanks for your message! This is an automated response. Someone will get back to you shortly.'
    }
    CHECK_INTERVAL = 5
    CHROME_PROFILE_PATH = None
    LOG_FILE = 'whatsapp_responder.log'
    LOG_LEVEL = 'INFO'

# Configure logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(LOG_FILE),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


class WhatsAppResponder:
    """WhatsApp message auto-responder class"""

    def __init__(self, chrome_profile_path=None, response_rules=None):
        """
        Initialize the WhatsApp responder

        Args:
            chrome_profile_path: Path to Chrome profile to save session (optional)
            response_rules: Custom response rules dictionary (optional)
        """
        self.driver = None
        self.chrome_profile_path = chrome_profile_path or CHROME_PROFILE_PATH
        self.processed_messages = set()

        # Use provided response rules or load from config
        self.response_rules = response_rules or RESPONSE_RULES

    def setup_driver(self):
        """Setup Chrome WebDriver with options"""
        logger.info("Setting up Chrome WebDriver...")

        options = webdriver.ChromeOptions()
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')
        options.add_argument('--disable-blink-features=AutomationControlled')
        options.add_experimental_option("excludeSwitches", ["enable-automation"])
        options.add_experimental_option('useAutomationExtension', False)

        # Use profile to save WhatsApp Web session
        if self.chrome_profile_path:
            options.add_argument(f'user-data-dir={self.chrome_profile_path}')

        self.driver = webdriver.Chrome(options=options)
        self.driver.maximize_window()
        logger.info("Chrome WebDriver initialized successfully")

    def open_whatsapp_web(self):
        """Open WhatsApp Web and wait for QR code scan"""
        logger.info("Opening WhatsApp Web...")
        self.driver.get('https://web.whatsapp.com')

        print("\n" + "="*60)
        print("Please scan the QR code with your phone to log in")
        print("="*60 + "\n")

        # Wait for user to scan QR code and login
        try:
            # Wait for the chat list to appear (indicates successful login)
            WebDriverWait(self.driver, 60).until(
                EC.presence_of_element_located((By.CSS_SELECTOR, '[data-testid="chat-list"]'))
            )
            logger.info("Successfully logged in to WhatsApp Web")
            print("\n✓ Login successful! Starting message monitoring...\n")
        except TimeoutException:
            logger.error("Timeout: QR code not scanned within 60 seconds")
            raise Exception("Failed to login - QR code scan timeout")

    def get_unread_chats(self):
        """Get list of chats with unread messages"""
        try:
            # Find chats with unread message indicator
            unread_chats = self.driver.find_elements(
                By.CSS_SELECTOR,
                'span[data-testid="icon-unread"]'
            )
            return unread_chats
        except NoSuchElementException:
            return []

    def get_contact_name(self):
        """Get the name of the current contact"""
        try:
            contact_element = self.driver.find_element(
                By.CSS_SELECTOR,
                'header span[data-testid="conversation-info-header-chat-title"]'
            )
            return contact_element.text
        except NoSuchElementException:
            return "Unknown"

    def get_latest_message(self):
        """Get the latest incoming message"""
        try:
            # Get all message containers
            messages = self.driver.find_elements(
                By.CSS_SELECTOR,
                'div[class*="message-in"]'
            )

            if messages:
                # Get the last incoming message
                latest_message = messages[-1]
                message_text_element = latest_message.find_element(
                    By.CSS_SELECTOR,
                    'span.selectable-text'
                )
                message_text = message_text_element.text

                # Create unique identifier for this message
                message_id = f"{self.get_contact_name()}_{message_text}_{len(messages)}"

                # Check if we've already processed this message
                if message_id not in self.processed_messages:
                    self.processed_messages.add(message_id)
                    return message_text

            return None
        except NoSuchElementException:
            return None

    def get_response(self, message):
        """
        Determine the appropriate response based on message content

        Args:
            message: The incoming message text

        Returns:
            Appropriate response string
        """
        message_lower = message.lower()

        # Check for keywords in the message
        for keyword, response in self.response_rules.items():
            if keyword != 'default' and keyword in message_lower:
                return response

        # Return default response if no keyword matched
        return self.response_rules['default']

    def send_message(self, message):
        """
        Send a message in the current chat

        Args:
            message: The message text to send
        """
        try:
            # Find the message input box
            message_box = self.driver.find_element(
                By.CSS_SELECTOR,
                'div[data-testid="conversation-compose-box-input"]'
            )

            # Type the message
            message_box.click()
            message_box.send_keys(message)

            # Send the message
            message_box.send_keys(Keys.RETURN)

            logger.info(f"Sent response: {message[:50]}...")
            time.sleep(1)

        except NoSuchElementException:
            logger.error("Could not find message input box")

    def process_chat(self, chat_element):
        """
        Process a chat with unread messages

        Args:
            chat_element: The chat element to process
        """
        try:
            # Click on the chat to open it
            chat_element.click()
            time.sleep(2)

            contact_name = self.get_contact_name()
            logger.info(f"Processing chat with: {contact_name}")

            # Get the latest message
            latest_message = self.get_latest_message()

            if latest_message:
                logger.info(f"Received message from {contact_name}: {latest_message[:50]}...")

                # Get appropriate response
                response = self.get_response(latest_message)

                # Send the response
                self.send_message(response)

                print(f"✓ Responded to {contact_name}")

        except Exception as e:
            logger.error(f"Error processing chat: {str(e)}")

    def run(self, check_interval=5):
        """
        Main loop to monitor and respond to messages

        Args:
            check_interval: Seconds to wait between checks (default: 5)
        """
        try:
            self.setup_driver()
            self.open_whatsapp_web()

            logger.info(f"Starting message monitoring (checking every {check_interval} seconds)")
            print(f"Bot is now active! Monitoring for new messages...\n")

            while True:
                try:
                    # Get unread chats
                    unread_chats = self.get_unread_chats()

                    if unread_chats:
                        logger.info(f"Found {len(unread_chats)} unread chat(s)")

                        for chat in unread_chats:
                            try:
                                self.process_chat(chat)
                            except Exception as e:
                                logger.error(f"Error processing individual chat: {str(e)}")
                                continue

                    # Wait before checking again
                    time.sleep(check_interval)

                except KeyboardInterrupt:
                    logger.info("Received keyboard interrupt, shutting down...")
                    break
                except Exception as e:
                    logger.error(f"Error in main loop: {str(e)}")
                    time.sleep(check_interval)
                    continue

        finally:
            self.cleanup()

    def cleanup(self):
        """Clean up resources"""
        if self.driver:
            logger.info("Closing browser...")
            self.driver.quit()
            logger.info("Browser closed successfully")


def main():
    """Main entry point"""
    print("\n" + "="*60)
    print("WhatsApp Auto-Responder Bot")
    print("="*60)
    print("\nThis bot will automatically respond to WhatsApp messages")
    print("Press Ctrl+C to stop the bot at any time\n")

    # Create and run the responder using settings from config.py
    responder = WhatsAppResponder()

    try:
        responder.run(check_interval=CHECK_INTERVAL)
    except Exception as e:
        logger.error(f"Fatal error: {str(e)}")
        print(f"\n✗ Error: {str(e)}")


if __name__ == "__main__":
    main()
