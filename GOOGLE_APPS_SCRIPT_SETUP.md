# Google Apps Script Setup Guide

This guide will help you set up the Google Apps Script to receive and store chicken farm reports from your LIFF app.

## Step 1: Create Google Apps Script Project

1. Go to [script.google.com](https://script.google.com)
2. Click **"New project"**
3. Replace the default `Code.gs` content with the code from `ChickenFarmReports.gs`
4. Save the project (Ctrl+S) and give it a name like "Chicken Farm Reports"

## Step 2: Create Google Sheets

1. Go to [sheets.google.com](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it "Chicken Farm Daily Reports"
4. Copy the spreadsheet ID from the URL (the long string between `/d/` and `/edit`)
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```

## Step 3: Configure the Script

1. In your Apps Script project, find this line:
   ```javascript
   const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
   ```
2. Replace `YOUR_GOOGLE_SHEET_ID_HERE` with your actual spreadsheet ID

## Step 4: Test the Setup

1. In Apps Script, click on the function dropdown and select `testSetup`
2. Click the **Run** button
3. Grant permissions when prompted:
   - Allow access to Google Sheets
   - Allow external connections
4. Check the execution log to confirm it worked
5. Check your Google Sheet - it should now have headers and one test row

## Step 5: Deploy as Web App

1. Click **Deploy** → **New deployment**
2. Choose type: **Web app**
3. Fill in the settings:
   - **Description**: "Chicken Farm Report API"
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
4. Click **Deploy**
5. Copy the **Web app URL** - it will look like:
   ```
   https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

## Step 6: Update LIFF App Configuration

1. In your LIFF app project, open `.env.local`
2. Replace the Apps Script URL:
   ```env
   NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```
3. Restart your Next.js development server

## Step 7: Test the Integration

1. Open your LIFF app
2. Fill out the Daily Report form
3. Submit the report
4. Check your Google Sheet to see the new data

## Google Sheet Columns

The script will create these columns automatically:

| Column | Description |
|--------|-------------|
| A | Name (Reporter name) |
| B | Timestamp (When report was submitted) |
| C | Eggs Size 0 (Count of size 0 eggs) |
| D | Eggs Size 1 (Count of size 1 eggs) |
| E | Eggs Size 2 (Count of size 2 eggs) |
| F | Eggs Size 3 (Count of size 3 eggs) |
| G | Eggs Size 4 (Count of size 4 eggs) |
| H | Eggs Size 5 (Count of size 5 eggs) |
| I | Feed Volume (kg) (Amount of food fed) |
| J | Dead Chicken Count (Number of chickens that died) |
| K | Current Chicken Count (Total living chickens) |
| L | Total Eggs (Calculated sum of all egg sizes) |

## Troubleshooting

### "Could not open spreadsheet" Error
- Verify the SHEET_ID is correct
- Make sure the spreadsheet exists and is accessible

### "Permission denied" Error
- Re-deploy the web app
- Ensure "Who has access" is set to "Anyone"
- Check that you granted all required permissions

### Reports not appearing in sheet
- Check the Apps Script execution log for errors
- Verify the web app URL is correct in your `.env.local`
- Test the endpoint directly with a tool like Postman

### CORS errors
- Apps Script web apps should handle CORS automatically
- If issues persist, make sure you're using POST requests for submissions

## Security Notes

- The web app is publicly accessible (required for LIFF apps)
- Consider adding authentication if needed
- Monitor the script execution quotas in Google Cloud Console
- Regularly backup your Google Sheet data

## Advanced Features

The Apps Script includes additional functions you can use:

- `getReportStats()`: Get summary statistics
- `testSetup()`: Test the configuration
- Custom validation and formatting

You can call these functions manually or extend the API to expose them via HTTP endpoints.