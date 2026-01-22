# imagen-digital-deck

## WhatsApp message responder (Python)

This repository includes a simple WhatsApp responder built with Flask and Twilio.

## Step-by-step setup (beginner-friendly)

### 1) Install Python

1. Open your browser and go to **https://www.python.org/downloads/**.
2. Click the **Download Python** button for your operating system.
3. Run the installer.
   - **Windows:** check the box **“Add Python to PATH”**, then click **Install Now**.
   - **macOS:** open the downloaded `.pkg` file and follow the prompts.
4. Verify Python is installed:

```bash
python --version
```

You should see a version like `Python 3.11.x`.

---

### 2) Download this project

1. Open your browser and go to the GitHub page where this project is hosted.
2. Click the green **Code** button.
3. Click **Download ZIP**.
4. Locate the ZIP in your **Downloads** folder.
5. Right-click it and choose **Extract All** (Windows) or **Open** (macOS).
6. Remember the folder where it extracts (you will use this in the next step).

---

### 3) Open a terminal in the project folder

**Windows:**
1. Open the extracted project folder.
2. Click the address bar at the top of File Explorer.
3. Type `cmd` and press **Enter**.

**macOS:**
1. Open the extracted project folder in Finder.
2. Right-click inside the folder and choose **New Terminal at Folder** (or open Terminal and `cd` into the folder).

---

### 4) Create a virtual environment

In the terminal, run:

```bash
python -m venv .venv
```

Then activate it:

**Windows:**
```bash
.venv\Scripts\activate
```

**macOS/Linux:**
```bash
source .venv/bin/activate
```

---

### 5) Install the required packages

```bash
pip install flask twilio
```

---

### 6) Create a Twilio account + WhatsApp sandbox

1. Go to **https://www.twilio.com/try-twilio** and create an account.
2. In the Twilio Console, click **Messaging** in the left sidebar.
3. Click **Try it out** → **Send a WhatsApp message** (or **WhatsApp Sandbox**).
4. Follow the instructions to join the sandbox from your phone (send the given code to the Twilio number).

---

### 7) Get your Twilio credentials

1. In the Twilio Console, click **Account** (top right) → **API Keys & Tokens**.
2. Copy your **Account SID** and **Auth Token**.

---

### 8) Set your environment variables

In the terminal (still in the project folder), run:

```bash
export TWILIO_ACCOUNT_SID="your_sid"
export TWILIO_AUTH_TOKEN="your_token"
export TWILIO_WHATSAPP_NUMBER="whatsapp:+14155238886"
```

**Windows PowerShell:**
```powershell
$env:TWILIO_ACCOUNT_SID="your_sid"
$env:TWILIO_AUTH_TOKEN="your_token"
$env:TWILIO_WHATSAPP_NUMBER="whatsapp:+14155238886"
```

Replace `your_sid` and `your_token` with the values from your Twilio console.
The WhatsApp number is the Twilio sandbox number shown in the WhatsApp Sandbox page.

---

### 9) Run the server

```bash
python whatsapp_responder.py
```

You should see output like:
```
 * Running on http://0.0.0.0:5000
```

---

### 10) Make your local server reachable (important!)

Twilio must reach your computer from the internet. The easiest way is **ngrok**:

1. Go to **https://ngrok.com/** and create a free account.
2. Download and install ngrok.
3. In a **new terminal window**, run:

```bash
ngrok http 5000
```

4. Copy the **Forwarding** URL (it looks like `https://abcd-1234.ngrok.io`).

---

### 11) Point Twilio to your webhook

1. Go back to the **Twilio Console**.
2. Navigate to **Messaging** → **Try it out** → **WhatsApp Sandbox**.
3. In the **“When a message comes in”** field, paste:

```
https://YOUR_NGROK_URL/whatsapp
```

4. Make sure the dropdown next to the URL is set to **HTTP POST**.
5. Click **Save**.

---

### 12) Test it

Send a WhatsApp message to the sandbox number you joined earlier:
- `menu`
- `hours`
- `location`
- `support`

You should receive a reply back.

---

## Reference (original short version)

### Requirements

- Python 3.9+
- Twilio account with WhatsApp sandbox enabled

### Setup (quick)

```bash
python -m venv .venv
source .venv/bin/activate
pip install flask twilio
```

Set your Twilio credentials and the WhatsApp sender number:

```bash
export TWILIO_ACCOUNT_SID="your_sid"
export TWILIO_AUTH_TOKEN="your_token"
export TWILIO_WHATSAPP_NUMBER="whatsapp:+14155238886"
```

### Run

```bash
python whatsapp_responder.py
```

### Example interactions

Send:
- `menu` → receive a list of options
- `hours` / `location` / `support` → receive quick replies
- anything else → default reply
