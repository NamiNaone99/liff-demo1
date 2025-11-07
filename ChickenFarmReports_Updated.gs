/**
 * Google Apps Script for Chicken Farm Daily Reports with User Management
 * 
 * Features:
 * - Store chicken farm reports
 * - Register farmers with LINE user ID and farm name
 * - Track consecutive days of reporting
 * - View report history per user
 * 
 * Setup Instructions:
 * 1. Create a new Google Apps Script project at script.google.com
 * 2. Replace the default Code.gs content with this script
 * 3. Create a new Google Sheets file with two sheets:
 *    - "ChickenReports" for reports
 *    - "Farmers" for farmer registration
 * 4. Copy the sheet ID from the URL and update SHEET_ID below
 * 5. Deploy as a web app with execute permissions for "Anyone"
 * 6. Copy the web app URL and use it in your LIFF app environment variables
 */

// Configuration - Replace with your actual Google Sheet ID
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
const REPORTS_SHEET_NAME = 'ChickenReports';
const FARMERS_SHEET_NAME = 'Farmers';

/**
 * Main function to handle all web app requests
 */
function doGet(e) {
  const method = e.parameter.method || 'GET';
  
  console.log('Received request with method:', method);
  
  if (method === 'POST') {
    return handlePost(e);
  } else if (method === 'REGISTER_FARMER') {
    return handleRegisterFarmer(e);
  } else if (method === 'GET_FARM_NAME') {
    return handleGetFarmName(e);
  } else if (method === 'GET_HISTORY') {
    return handleGetHistory(e);
  } else if (method === 'GET_ALL_FARMERS') {
    return handleGetAllFarmers(e);
  } else {
    return createResponse(true, 'Chicken Farm Report API is running');
  }
}

/**
 * Handle actual POST requests (for form submissions)
 */
function doPost(e) {
  try {
    console.log('Received POST request');
    
    let data;
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received in POST request');
    }
    
    console.log('POST data:', data);
    
    // Route based on action
    if (data.action === 'REGISTER_FARMER') {
      return handleRegisterFarmerPost(data);
    } else {
      // Default to report submission
      return handleReportSubmission(data);
    }
    
  } catch (error) {
    console.error('Error in doPost:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle POST requests for submitting reports
 */
function handlePost(e) {
  try {
    console.log('Handling POST request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else {
      return createResponse(false, 'No data received in request');
    }
    
    console.log('Received report data:', data);
    
    if (!validateReportData(data)) {
      return createResponse(false, 'Invalid report data structure');
    }
    
    // Save to Google Sheets
    const rowId = saveToSheet(data);
    
    // Calculate consecutive days for this user
    let consecutiveDays = 1;
    if (data.userId) {
      consecutiveDays = calculateConsecutiveDays(data.userId);
    }
    
    return createResponse(true, 'Report saved successfully', rowId, consecutiveDays);
    
  } catch (error) {
    console.error('Error processing POST request:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle report submission from POST
 */
function handleReportSubmission(data) {
  try {
    console.log('Handling report submission');
    
    if (!validateReportData(data)) {
      return createResponse(false, 'Invalid report data structure');
    }
    
    // Save to Google Sheets
    const rowId = saveToSheet(data);
    
    // Calculate consecutive days for this user
    let consecutiveDays = 1;
    if (data.userId) {
      consecutiveDays = calculateConsecutiveDays(data.userId);
    }
    
    return createResponse(true, 'Report saved successfully', rowId, consecutiveDays);
    
  } catch (error) {
    console.error('Error submitting report:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle farmer registration from POST
 */
function handleRegisterFarmerPost(data) {
  try {
    console.log('Handling farmer registration from POST');
    
    if (!data.lineUserId || !data.farmName) {
      return createResponse(false, 'LINE User ID and Farm Name are required');
    }
    
    const farmersSheet = getFarmersSheet();
    
    // Check if user already registered
    const dataRange = farmersSheet.getDataRange();
    const values = dataRange.getValues();
    const headers = values[0];
    const userIdIndex = headers.indexOf('LINE User ID');
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][userIdIndex] === data.lineUserId) {
        return createResponse(false, 'This user is already registered');
      }
    }
    
    // Register new farmer
    const rowData = [
      data.lineUserId,
      data.farmName,
      new Date().toISOString(),
      true
    ];
    
    farmersSheet.appendRow(rowData);
    
    return createResponse(true, 'Farmer registered successfully');
    
  } catch (error) {
    console.error('Error registering farmer:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle farmer registration
 */
function handleRegisterFarmer(e) {
  try {
    console.log('Handling REGISTER_FARMER request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId, farmName } = data;
    
    if (!lineUserId || !farmName) {
      return createResponse(false, 'Missing lineUserId or farmName');
    }
    
    // Check if user already exists
    const farmersSheet = getFarmersSheet();
    const existingRow = findFarmerRow(lineUserId);
    
    if (existingRow > 0) {
      return createResponse(false, 'Farmer already registered');
    }
    
    // Add new farmer
    const timestamp = new Date().toISOString();
    farmersSheet.appendRow([lineUserId, farmName, timestamp, true]);
    
    return createResponse(true, 'Farmer registered successfully');
    
  } catch (error) {
    console.error('Error registering farmer:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get farm name for a user
 */
function handleGetFarmName(e) {
  try {
    console.log('Handling GET_FARM_NAME request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId } = data;
    
    if (!lineUserId) {
      return createResponse(false, 'Missing lineUserId');
    }
    
    const rowIndex = findFarmerRow(lineUserId);
    
    if (rowIndex > 0) {
      const farmersSheet = getFarmersSheet();
      const farmName = farmersSheet.getRange(rowIndex, 2).getValue();
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        farmName: farmName
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return createResponse(false, 'Farmer not found');
    }
    
  } catch (error) {
    console.error('Error getting farm name:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get report history for a user
 */
function handleGetHistory(e) {
  try {
    console.log('Handling GET_HISTORY request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId } = data;
    
    if (!lineUserId) {
      return createResponse(false, 'Missing lineUserId');
    }
    
    const reportsSheet = getReportsSheet();
    const dataRange = reportsSheet.getDataRange();
    const values = dataRange.getValues();
    
    // Find column indices
    const headers = values[0];
    const userIdIndex = headers.indexOf('User ID');
    
    if (userIdIndex < 0) {
      return createResponse(false, 'User ID column not found');
    }
    
    // Filter reports by user ID
    const reports = [];
    for (let i = 1; i < values.length; i++) {
      if (values[i][userIdIndex] === lineUserId) {
        const report = {
          name: values[i][1],
          timestamp: values[i][2],
          eggVolumes: {
            sizeS: values[i][3] || 0,
            sizeM: values[i][4] || 0,
            sizeL: values[i][5] || 0,
            damaged: values[i][6] || 0,
          },
          feedVolumeKg: values[i][7] || 0,
          deadChickenVolume: values[i][8] || 0,
          currentChickenCount: values[i][9] || 0,
          sickChickenCount: values[i][10] || 0,
          sickChickenCauses: values[i][11] ? values[i][11].split(', ') : [],
        };
        reports.push(report);
      }
    }
    
    // Sort by timestamp descending (newest first)
    reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Calculate consecutive days
    const consecutiveDays = calculateConsecutiveDays(lineUserId);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      reports: reports,
      consecutiveDays: consecutiveDays
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error getting history:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get all registered farmers
 */
function handleGetAllFarmers(e) {
  try {
    console.log('Handling GET_ALL_FARMERS request');
    
    const farmersSheet = getFarmersSheet();
    const dataRange = farmersSheet.getDataRange();
    const values = dataRange.getValues();
    
    const farmers = [];
    for (let i = 1; i < values.length; i++) {
      farmers.push({
        lineUserId: values[i][0],
        farmName: values[i][1],
        registeredAt: values[i][2],
        isActive: values[i][3]
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      farmers: farmers
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error getting farmers:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Calculate consecutive days of reporting for a user
 */
function calculateConsecutiveDays(userId) {
  try {
    const reportsSheet = getReportsSheet();
    const dataRange = reportsSheet.getDataRange();
    const values = dataRange.getValues();
    
    const headers = values[0];
    const userIdIndex = headers.indexOf('User ID');
    const timestampIndex = headers.indexOf('Timestamp');
    
    if (userIdIndex < 0 || timestampIndex < 0) {
      return 1;
    }
    
    // Get all dates this user has submitted reports
    const userDates = [];
    for (let i = 1; i < values.length; i++) {
      if (values[i][userIdIndex] === userId) {
        const date = new Date(values[i][timestampIndex]);
        const dateString = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
        if (!userDates.includes(dateString)) {
          userDates.push(dateString);
        }
      }
    }
    
    if (userDates.length === 0) {
      return 1;
    }
    
    // Sort dates descending
    userDates.sort((a, b) => new Date(b) - new Date(a));
    
    // Count consecutive days from today backwards
    let consecutiveDays = 0;
    const today = new Date();
    const todayString = Utilities.formatDate(today, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    
    let checkDate = new Date(today);
    for (let i = 0; i < userDates.length; i++) {
      const checkDateString = Utilities.formatDate(checkDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      
      if (userDates.includes(checkDateString)) {
        consecutiveDays++;
        checkDate.setDate(checkDate.getDate() - 1); // Go back one day
      } else {
        break; // Streak broken
      }
    }
    
    return Math.max(consecutiveDays, 1);
    
  } catch (error) {
    console.error('Error calculating consecutive days:', error);
    return 1;
  }
}

/**
 * Find farmer row by LINE user ID
 */
function findFarmerRow(lineUserId) {
  try {
    const farmersSheet = getFarmersSheet();
    const dataRange = farmersSheet.getDataRange();
    const values = dataRange.getValues();
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === lineUserId) {
        return i + 1; // Return 1-based row index
      }
    }
    
    return -1; // Not found
  } catch (error) {
    console.error('Error finding farmer:', error);
    return -1;
  }
}

/**
 * Validate report data structure
 */
function validateReportData(data) {
  if (!data || typeof data !== 'object') {
    console.error('Data is not an object');
    return false;
  }
  
  const requiredFields = ['name', 'timestamp', 'eggVolumes'];
  for (const field of requiredFields) {
    if (!(field in data)) {
      console.error('Missing required field:', field);
      return false;
    }
  }
  
  if (!data.eggVolumes || typeof data.eggVolumes !== 'object') {
    console.error('eggVolumes is not an object');
    return false;
  }
  
  return true;
}

/**
 * Save report data to Google Sheet
 */
function saveToSheet(data) {
  const sheet = getReportsSheet();
  
  // Prepare row data
  const rowData = [
    new Date().toISOString(),
    data.name,
    data.timestamp,
    data.eggVolumes.sizeS || 0,
    data.eggVolumes.sizeM || 0,
    data.eggVolumes.sizeL || 0,
    data.eggVolumes.damaged || 0,
    data.feedVolumeKg || 0,
    data.deadChickenVolume || 0,
    data.currentChickenCount || 0,
    data.sickChickenCount || 0,
    Array.isArray(data.sickChickenCauses) ? data.sickChickenCauses.join(', ') : '',
    data.userId || '',
    data.farmName || ''
  ];
  
  sheet.appendRow(rowData);
  
  return sheet.getLastRow();
}

/**
 * Get or create reports sheet
 */
function getReportsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(REPORTS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(REPORTS_SHEET_NAME);
    sheet.appendRow([
      'Submission Time',
      'Reporter Name',
      'Timestamp',
      'Size S Eggs',
      'Size M Eggs',
      'Size L Eggs',
      'Damaged Eggs',
      'Feed Volume (kg)',
      'Dead Chickens',
      'Current Chicken Count',
      'Sick Chickens',
      'Sick Chicken Causes',
      'User ID',
      'Farm Name'
    ]);
  }
  
  return sheet;
}

/**
 * Get or create farmers sheet
 */
function getFarmersSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(FARMERS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(FARMERS_SHEET_NAME);
    sheet.appendRow([
      'LINE User ID',
      'Farm Name',
      'Registered At',
      'Is Active'
    ]);
  }
  
  return sheet;
}

/**
 * Create JSON response with CORS headers
 */
function createResponse(success, message, rowId = null, consecutiveDays = null) {
  const response = {
    success: success,
    message: message
  };
  
  if (rowId !== null) {
    response.rowId = rowId;
  }
  
  if (consecutiveDays !== null) {
    response.consecutiveDays = consecutiveDays;
  }
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}
