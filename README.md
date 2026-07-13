# Seeroo Travels Attock — Deployment & Setup Guide

This guide details the step-by-step process of deploying the secure Google Sheets backend automation and linking it with the luxury frontend website interface.

---

## 1. Google Sheets & Apps Script Backend Deployment

The backend sheet and endpoint are automated using Google Apps Script. Follow these steps to configure your database and API:

### Step A: Initialize the Code
1. Open [Google Drive](https://drive.google.com/) and click **New** > **Google Sheets** (or open an existing sheet).
2. Note: The script is designed to automatically create the spreadsheet for you, but opening Google Drive or creating an initial sheet ensures you have an active Google environment.
3. Open [Google Apps Script Home](https://script.google.com/).
4. Click **New Project** and name it `Seeroo Travels Booking Endpoint`.
5. Erase any default code in the code editor window, copy the contents of the local [`Code.gs`](file:///c:/Users/Khalil%20Ahmad/OneDrive/Desktop/DemoProjects/Seeroo%20Travel%20Website/Code.gs) file, and paste it into the editor.
6. Click the **Save** (diskette) icon.

### Step B: Configure Script Credentials (API Key & Sheet ID)
1. In the file list on the left, make sure you select `Code.gs`.
2. Locate the `setupScriptProperties()` function near the top:
   ```javascript
   function setupScriptProperties() {
     const scriptProperties = PropertiesService.getScriptProperties();
     scriptProperties.setProperty(PROP_API_KEY, 'YOUR_SECURE_API_KEY_HERE'); // <-- REPLACE THIS WITH A SECURE PASSWORD/TOKEN
     // ...
   }
   ```
3. Replace `'YOUR_SECURE_API_KEY_HERE'` with a secret passphrase of your choice (e.g. `SeerooSecureSecretToken2026`). Keep a copy of this key, as you will paste it into the frontend code.
4. Click the dropdown menu at the top of the editor (next to the "Debug" button) and select **setupScriptProperties**.
5. Click **Run**.
6. Google will request permissions. Click **Review Permissions**, select your Google account, click **Advanced** (under the warning screen), and click **Go to Untitled project (unsafe)** or **Go to Seeroo Travels Booking Endpoint**. Click **Allow**.
7. In the execution log, verify that it says `Script Properties initialized successfully.`
8. Check your Google Drive home directory. You will see a newly created spreadsheet named `Seeroo Travels Bookings` initialized with 3 demo rows.

### Step C: Deploy as a Web App
1. At the top right of the Apps Script editor, click **Deploy** > **New deployment**.
2. Click the gear icon next to "Select type" and select **Web app**.
3. Fill out the fields:
   * **Description**: `Seeroo Travels Form API`
   * **Execute as**: `Me (your-email@gmail.com)`
   * **Who has access**: `Anyone` (This is critical to allow public submissions from your site).
4. Click **Deploy**.
5. Once the deployment finishes, copy the **Web app URL** shown on the screen. It should look like this:
   `https://script.google.com/macros/s/AKfycb.../exec`

---

## 2. Connecting the Frontend to the Backend

Now that your Google Sheets API is live, you must update the connection details on the frontend code.

1. Open [`index.html`](file:///c:/Users/Khalil%20Ahmad/OneDrive/Desktop/DemoProjects/Seeroo%20Travel%20Website/index.html) in your code editor.
2. Scroll to the bottom of the file (around line 690) to find the `<script>` tag configuration constants:
   ```javascript
   // BACKEND APPS SCRIPT CONFIGURATION
   const API_URL = "YOUR_APPS_SCRIPT_URL_HERE"; // <-- REPLACE WITH YOUR WEB APP URL
   const API_KEY = "YOUR_SECURE_API_KEY_HERE"; // <-- REPLACE WITH THE KEY SET IN setupScriptProperties
   ```
3. Replace `"YOUR_APPS_SCRIPT_URL_HERE"` with the copied Google Web App URL.
4. Replace `"YOUR_SECURE_API_KEY_HERE"` with the custom API Key you set in Step B.
5. Save the file.

---

## 3. Google Sheet Auto-Setup Details

When you trigger `setupScriptProperties()`, the script executes the following database routine:

* **Dynamic Lookup**: It checks if a spreadsheet ID is already stored in the hidden Script Properties service.
* **Auto-Creation**: If no spreadsheet is linked, it contacts the Google Drive API and creates a spreadsheet titled `Seeroo Travels Bookings`.
* **Database Headers**: It initializes the first tab ("Reservations") and appends a styled, blue-colored, bold header row containing:
  `[Timestamp, Full Name, WhatsApp / Phone, Selected Tour, Seats, Special Requests & Coordinator Notes]`
* **Mock Rows**: Inserts 3 sample entries simulating Hunza, Neelum Valley, and Khanpur Lake reservation signups to verify structural database operations.
* **Persistence**: Stores the generated Spreadsheet ID back in Script Properties, ensuring future posts append rows to the same sheet instead of creating duplicates.

---

## 4. Running the Frontend Website Locally

To test the page design, transitions, and database sync:

1. Double-click the [`index.html`](file:///c:/Users/Khalil%20Ahmad/OneDrive/Desktop/DemoProjects/Seeroo%20Travel%20Website/index.html) file to open it directly in any web browser.
2. Alternatively, run a local development server in the workspace directory. For example, if you have python installed:
   ```bash
   python -m http.server 8000
   ```
   Then navigate to `http://localhost:8000` in your browser.
3. Fill out the reservation form and click **Submit Reservation Request**.
4. Check your linked Google Sheet in real time. The details will populate instantly in a new row at the bottom of the sheet.
