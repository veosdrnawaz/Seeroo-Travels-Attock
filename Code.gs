/**
 * Seeroo Travels Attock - Secure Google Sheets Booking Engine
 * Production-ready Apps Script Backend for Form Processing
 */

// Script Properties keys
const PROP_SPREADSHEET_ID = 'SPREADSHEET_ID';
const PROP_API_KEY = 'API_KEY';

/**
 * setupScriptProperties - Run this function once in the Apps Script editor
 * to initialize the API Key and optionally set an existing Spreadsheet ID.
 */
function setupScriptProperties() {
  const scriptProperties = PropertiesService.getScriptProperties();
  
  // Set a secure, random API Key if not already present
  // Change "your-default-secure-key" to a strong random string
  scriptProperties.setProperty(PROP_API_KEY, 'YOUR_SECURE_API_KEY_HERE');
  
  // If you already have a spreadsheet, uncomment and set the ID below:
  // scriptProperties.setProperty(PROP_SPREADSHEET_ID, 'YOUR_EXISTING_SPREADSHEET_ID');
  
  Logger.log('Script Properties initialized successfully.');
  Logger.log('API Key set to: ' + scriptProperties.getProperty(PROP_API_KEY));
  
  // Run auto-setup helper to verify sheet creation
  getOrCreateSpreadsheet();
}

/**
 * doPost - Core endpoint handling form submissions.
 * Handles incoming JSON payloads, validates API Key, parses fields,
 * and appends a row to the booking spreadsheet.
 */
function doPost(e) {
  // CORS Configuration
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-API-KEY'
  };

  try {
    // 1. Verify request payload exists
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ status: 'error', message: 'No payload detected.' }, 400, headers);
    }

    // 2. Parse Request Body
    // Client sends Content-Type 'text/plain' to avoid preflight issues, payload is a JSON string
    const requestData = JSON.parse(e.postData.contents);
    
    // 3. API Key Validation
    const clientApiKey = requestData.apiKey;
    const systemApiKey = PropertiesService.getScriptProperties().getProperty(PROP_API_KEY);
    
    if (!systemApiKey) {
      return createJsonResponse({ status: 'error', message: 'API key is not configured on the backend. Please run setupScriptProperties().' }, 500, headers);
    }
    
    if (clientApiKey !== systemApiKey) {
      return createJsonResponse({ status: 'error', message: 'Unauthorized: Invalid API Key.' }, 401, headers);
    }

    // 4. Validate Input Data
    const data = requestData.data;
    if (!data) {
      return createJsonResponse({ status: 'error', message: 'Missing data object.' }, 400, headers);
    }

    const name = data.name ? data.name.toString().trim() : '';
    const phone = data.phone ? data.phone.toString().trim() : '';
    const tour = data.tour ? data.tour.toString().trim() : '';
    const seats = parseInt(data.seats);
    const requests = data.requests ? data.requests.toString().trim() : '';

    if (!name || !phone || !tour || isNaN(seats) || seats < 1) {
      return createJsonResponse({ status: 'error', message: 'Validation failed: Invalid or missing required fields.' }, 400, headers);
    }

    // 5. Connect to Google Sheets & Append Record
    const ss = getOrCreateSpreadsheet();
    const sheet = ss.getSheets()[0]; // Use first sheet tab

    const timestamp = new Date();
    sheet.appendRow([
      timestamp,
      name,
      "'" + phone, // Prefix with single quote to preserve leading zeroes in Excel/Sheets format
      tour,
      seats,
      requests
    ]);

    // 6. Return Success Response
    return createJsonResponse({ status: 'success', message: 'Booking entry successfully registered.' }, 200, headers);

  } catch (error) {
    Logger.log('Execution error: ' + error.toString());
    return createJsonResponse({ status: 'error', message: 'Internal Server Error: ' + error.toString() }, 500, headers);
  }
}

/**
 * doOptions - Handle preflight precheck requests if sent.
 */
function doOptions(e) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-API-KEY',
    'Access-Control-Max-Age': '86400'
  };
  return ContentService.createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders(headers);
}

/**
 * getOrCreateSpreadsheet - Helper to load the current spreadsheet or
 * automatically create a new one with header values and demo records.
 */
function getOrCreateSpreadsheet() {
  const scriptProperties = PropertiesService.getScriptProperties();
  let spreadsheetId = scriptProperties.getProperty(PROP_SPREADSHEET_ID);
  let ss;

  if (spreadsheetId) {
    try {
      ss = SpreadsheetApp.openById(spreadsheetId);
    } catch (e) {
      Logger.log('Spreadsheet ID found in properties but failed to open. Creating new spreadsheet...');
    }
  }

  // Create a new spreadsheet if not found or failed to load
  if (!ss) {
    ss = SpreadsheetApp.create('Seeroo Travels Bookings');
    spreadsheetId = ss.getId();
    scriptProperties.setProperty(PROP_SPREADSHEET_ID, spreadsheetId);
    
    const sheet = ss.getSheets()[0];
    sheet.setName('Reservations');
    
    // Add header styles & content
    const headers = ['Timestamp', 'Full Name', 'WhatsApp / Phone', 'Selected Tour', 'Seats', 'Special Requests & Coordinator Notes'];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
         .setFontWeight('bold')
         .setBackground('#0066cc')
         .setFontColor('#ffffff')
         .setHorizontalAlignment('center');
         
    // Insert 3 demo rows automatically
    sheet.appendRow([new Date(), 'Demo Reservation 1', '03001234567', 'Hunza Valley Odyssey', 4, 'Require front seating for children']);
    sheet.appendRow([new Date(), 'Demo Reservation 2', '03217654321', 'Neelum Valley Escape', 2, 'Safe travel coordination request for female travelers']);
    sheet.appendRow([new Date(), 'Demo Reservation 3', '03339876543', 'Khanpur Lake & Margalla', 6, 'Family lunch layout request']);
    
    // Auto-fit columns
    sheet.autoResizeColumns(1, headers.length);
  }

  return ss;
}

/**
 * createJsonResponse - Helper to serialize data and return consistent JSON with CORS headers.
 */
function createJsonResponse(obj, statusCode, headers) {
  const output = ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  
  if (headers) {
    output.setHeaders(headers);
  }
  
  return output;
}
