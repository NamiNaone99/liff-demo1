/**
 * Google Apps Script for Chicken Farm Daily Reports
 * 
 * This script receives POST requests with chicken farm data and saves them to a Google Sheet
 * 
 * Setup Instructions:
 * 1. Create a new Google Apps Script project at script.google.com
 * 2. Replace the default Code.gs content with this script
 * 3. Create a new Google Sheets file for storing the reports
 * 4. Copy the sheet ID from the URL and update SHEET_ID below
 * 5. Deploy as a web app with execute permissions for "Anyone"
 * 6. Copy the web app URL and use it in your LIFF app environment variables
 */

// Configuration - Replace with your actual Google Sheet ID
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
const SHEET_NAME = 'ChickenReports';

/**
 * Main function to handle all web app requests
 * Google Apps Script routes all requests through doGet for web apps
 */
function doGet(e) {
  // Handle different HTTP methods
  const method = e.parameter.method || 'GET';
  
  console.log('Received request with method:', method);
  console.log('Request parameters:', e.parameter);
  
  if (method === 'POST') {
    return handlePost(e);
  } else {
    console.log('Received GET request for connectivity test');
    return createResponse(true, 'Chicken Farm Report API is running');
  }
}

/**
 * Handle POST requests (called from doGet when method=POST)
 */
function handlePost(e) {
  try {
    console.log('Handling POST request');
    console.log('Full event object:', e);
    console.log('Parameters:', e.parameter);
    console.log('Post data:', e.postData);
    
    // Get the data from the request
    let data;
    
    if (e.parameter && e.parameter.data) {
      // Form data approach - data is in e.parameter.data
      console.log('Using form data approach');
      console.log('Raw parameter data:', e.parameter.data);
      try {
        data = JSON.parse(e.parameter.data);
        console.log('Successfully parsed form data:', data);
      } catch (parseError) {
        console.error('Error parsing form data:', parseError);
        return createResponse(false, 'Invalid JSON in form data: ' + parseError.toString());
      }
    } else if (e.postData && e.postData.contents) {
      // Regular POST request with JSON body
      console.log('Using JSON body approach');
      console.log('Content type:', e.postData.type);
      console.log('Raw data:', e.postData.contents);
      try {
        data = JSON.parse(e.postData.contents);
        console.log('Successfully parsed JSON body:', data);
      } catch (parseError) {
        console.error('Error parsing JSON body:', parseError);
        return createResponse(false, 'Invalid JSON format: ' + parseError.toString());
      }
    } else {
      console.error('No data found in request');
      console.log('Available parameters:', Object.keys(e.parameter || {}));
      console.log('PostData available:', !!e.postData);
      return createResponse(false, 'No data received in request');
    }
    
    console.log('Final parsed data:', data);
    console.log('Data type:', typeof data);
    console.log('Data keys:', Object.keys(data));
    
    // Validate the data
    if (!validateReportData(data)) {
      console.error('Data validation failed');
      console.error('Failed data object:', JSON.stringify(data));
      return createResponse(false, 'Invalid report data structure');
    }
    
    // Save to Google Sheets
    console.log('Attempting to save to sheet...');
    const rowId = saveToSheet(data);
    console.log('Successfully saved to row:', rowId);
    
    return createResponse(true, 'Report saved successfully', rowId);
    
  } catch (error) {
    console.error('Error processing POST request:', error);
    console.error('Error stack:', error.stack);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle POST requests (this may be called directly by some requests)
 */
function doPost(e) {
  console.log('Direct POST request received');
  return handlePost(e);
}

/**
 * Validate the incoming report data
 */
function validateReportData(data) {
  console.log('Starting validation...');
  console.log('Data:', JSON.stringify(data));
  
  if (!data || typeof data !== 'object') {
    console.error('Data is not an object');
    return false;
  }
  
  // Required fields
  const requiredFields = ['name', 'timestamp', 'eggVolumes', 'feedVolumeKg', 'deadChickenVolume', 'currentChickenCount', 'sickChickenCount'];
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      console.error('Missing required field:', field);
      return false;
    }
  }
  
  console.log('Required fields check passed');
  
  // Validate eggVolumes structure
  if (typeof data.eggVolumes !== 'object') {
    console.error('eggVolumes is not an object');
    return false;
  }
  
  const eggSizes = ['size0', 'size1', 'size2', 'size3', 'size4', 'size5'];
  for (const size of eggSizes) {
    if (!(size in data.eggVolumes) || typeof data.eggVolumes[size] !== 'number') {
      console.error('Invalid or missing egg volume for', size, '- value:', data.eggVolumes[size]);
      return false;
    }
  }
  
  console.log('eggVolumes validation passed');
  
  // Validate numeric fields
  const numericFields = ['feedVolumeKg', 'deadChickenVolume', 'currentChickenCount', 'sickChickenCount'];
  for (const field of numericFields) {
    if (typeof data[field] !== 'number') {
      console.error('Invalid type for numeric field:', field, '- value:', data[field], 'type:', typeof data[field]);
      return false;
    }
  }
  
  console.log('All validation passed successfully!');
  return true;
}

/**
 * Save report data to Google Sheets
 */
function saveToSheet(data) {
  // Open the spreadsheet
  const sheet = getOrCreateSheet();
  
  // Prepare the row data
  const timestamp = new Date(data.timestamp);
  
  // Calculate total eggs
  const totalEggs = data.eggVolumes.size0 + data.eggVolumes.size1 + data.eggVolumes.size2 + 
                    data.eggVolumes.size3 + data.eggVolumes.size4 + data.eggVolumes.size5;
  
  const rowData = [
    data.name,                           // A: Name
    timestamp,                           // B: Timestamp
    data.eggVolumes.size0,              // C: Eggs Size 0
    data.eggVolumes.size1,              // D: Eggs Size 1
    data.eggVolumes.size2,              // E: Eggs Size 2
    data.eggVolumes.size3,              // F: Eggs Size 3
    data.eggVolumes.size4,              // G: Eggs Size 4
    data.eggVolumes.size5,              // H: Eggs Size 5
    data.feedVolumeKg,                  // I: Feed Volume (kg)
    data.deadChickenVolume,             // J: Dead Chicken Count
    data.currentChickenCount,           // K: Current Chicken Count
    totalEggs,                          // L: Total Eggs
    data.sickChickenCount,              // M: Sick Chicken Count
    data.sickChickenCause || ''         // N: Sick Chicken Cause
  ];
  
  // Append the row
  sheet.appendRow(rowData);
  
  // Return the row number
  return sheet.getLastRow();
}

/**
 * Get or create the sheet with proper headers
 */
function getOrCreateSheet() {
  let spreadsheet;
  
  try {
    spreadsheet = SpreadsheetApp.openById(SHEET_ID);
  } catch (error) {
    throw new Error('Could not open spreadsheet. Please check the SHEET_ID.');
  }
  
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  
  // Create the sheet if it doesn't exist
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    
    // Add headers
    const headers = [
      'Name',
      'Timestamp',
      'Eggs Size 0',
      'Eggs Size 1', 
      'Eggs Size 2',
      'Eggs Size 3',
      'Eggs Size 4',
      'Eggs Size 5',
      'Feed Volume (kg)',
      'Dead Chicken Count',
      'Current Chicken Count',
      'Total Eggs',
      'Sick Chicken Count',
      'Sick Chicken Cause'
    ];
    
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format the header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4CAF50');
    headerRange.setFontColor('white');
    
    // Set column widths
    sheet.setColumnWidth(1, 150); // Name
    sheet.setColumnWidth(2, 180); // Timestamp
    for (let i = 3; i <= 8; i++) {
      sheet.setColumnWidth(i, 100); // Egg sizes
    }
    sheet.setColumnWidth(9, 130);  // Feed volume
    sheet.setColumnWidth(10, 150); // Dead chickens
    sheet.setColumnWidth(11, 160); // Current chickens
    sheet.setColumnWidth(12, 120); // Total eggs
    
    // Freeze the header row
    sheet.setFrozenRows(1);
  }
  
  return sheet;
}

/**
 * Create a standardized JSON response
 */
function createResponse(success, message, rowId = null) {
  const response = {
    success: success,
    message: message,
    timestamp: new Date().toISOString()
  };
  
  if (rowId !== null) {
    response.rowId = rowId;
  }
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Test function to verify the script setup
 */
function testSetup() {
  try {
    console.log('=== Testing Script Setup ===');
    
    // Test sheet access
    console.log('Testing sheet access...');
    const sheet = getOrCreateSheet();
    console.log('Sheet access successful. Sheet name:', sheet.getName());
    
    const testData = {
      name: 'Test User',
      timestamp: new Date().toISOString(),
      eggVolumes: {
        size0: 10,
        size1: 15,
        size2: 20,
        size3: 12,
        size4: 8,
        size5: 5
      },
      feedVolumeKg: 25.5,
      deadChickenVolume: 2,
      currentChickenCount: 150
    };
    
    console.log('Testing with data:', testData);
    
    // Test validation
    console.log('Testing data validation...');
    if (validateReportData(testData)) {
      console.log('Data validation passed');
      
      // Test saving
      console.log('Testing data save...');
      const rowId = saveToSheet(testData);
      console.log('Test successful! Data saved to row:', rowId);
      return true;
    } else {
      console.log('Test failed: Data validation failed');
      return false;
    }
    
  } catch (error) {
    console.error('Test failed:', error);
    console.error('Error stack:', error.stack);
    return false;
  }
}

/**
 * Test function specifically for POST request simulation
 */
function testPostRequest() {
  try {
    console.log('=== Testing POST Request Simulation ===');
    
    const testData = {
      name: 'POST Test User',
      timestamp: new Date().toISOString(),
      eggVolumes: {
        size0: 5,
        size1: 10,
        size2: 15,
        size3: 8,
        size4: 4,
        size5: 2
      },
      feedVolumeKg: 20.0,
      deadChickenVolume: 1,
      currentChickenCount: 100
    };
    
    // Simulate the POST request structure
    const mockEvent = {
      postData: {
        contents: JSON.stringify(testData),
        type: 'application/json'
      }
    };
    
    console.log('Simulating POST request with data:', testData);
    
    // Call doPost function
    const response = doPost(mockEvent);
    const responseText = response.getContent();
    const responseData = JSON.parse(responseText);
    
    console.log('POST response:', responseData);
    
    if (responseData.success) {
      console.log('POST test successful!');
      return true;
    } else {
      console.log('POST test failed:', responseData.message);
      return false;
    }
    
  } catch (error) {
    console.error('POST test failed:', error);
    console.error('Error stack:', error.stack);
    return false;
  }
}

/**
 * Get statistics from the reports
 */
function getReportStats() {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    
    if (lastRow <= 1) {
      return { totalReports: 0 };
    }
    
    const data = sheet.getRange(2, 1, lastRow - 1, 12).getValues();
    
    const stats = {
      totalReports: data.length,
      latestReport: data[data.length - 1][1], // Latest timestamp
      totalEggsCollected: data.reduce((sum, row) => sum + (row[11] || 0), 0),
      totalFeedUsed: data.reduce((sum, row) => sum + (row[8] || 0), 0),
      totalDeaths: data.reduce((sum, row) => sum + (row[9] || 0), 0)
    };
    
    return stats;
    
  } catch (error) {
    console.error('Error getting stats:', error);
    return { error: error.toString() };
  }
}