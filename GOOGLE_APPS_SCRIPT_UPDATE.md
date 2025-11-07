# Google Apps Script Update Instructions

## Issue
The application is getting a CORS error when submitting reports. This happens because:
1. The browser sends a POST request to Google Apps Script
2. Google Apps Script needs both `doGet` and `doPost` functions properly configured
3. The deployment settings must allow anonymous access

## Solution Steps

### Step 1: Update the Google Apps Script Code

1. Go to your Google Apps Script project: https://script.google.com
2. Open your existing project
3. Replace the entire code with the updated `ChickenFarmReports_Updated.gs` file from this repository
4. Make sure to update the `SHEET_ID` constant with your actual Google Sheet ID

### Step 2: Deploy the Web App (IMPORTANT!)

After updating the code, you **MUST redeploy** the web app:

1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure the deployment:
   - **Description**: `Updated with CORS support and egg size changes`
   - **Execute as**: **Me** (your email)
   - **Who has access**: **Anyone** (CRITICAL for LIFF apps!)
5. Click **Deploy**
6. Copy the **new Web App URL**
7. Update your `.env.local` file with the new URL:
   ```
   NEXT_PUBLIC_SHEET_URL=YOUR_NEW_WEB_APP_URL_HERE
   ```

### Step 3: Update Your Google Sheet Headers

Since we changed egg sizes from 0-5 to S, M, L, update your sheet headers:

**Old Headers:**
```
Submission Time | Reporter Name | Timestamp | Size 0 Eggs | Size 1 Eggs | Size 2 Eggs | Size 3 Eggs | Size 4 Eggs | Size 5 Eggs | Feed Volume (kg) | ...
```

**New Headers:**
```
Submission Time | Reporter Name | Timestamp | Size S Eggs | Size M Eggs | Size L Eggs | Feed Volume (kg) | ...
```

### Step 4: Test the Connection

1. Restart your Next.js development server:
   ```powershell
   npm run dev
   ```
2. Open the application
3. Try submitting a test report
4. Check your Google Sheet to verify the data was saved

## Common Issues

### Issue: "Network error: Could not connect to Google Apps Script"

**Solutions:**
1. Verify the web app URL in `.env.local` is correct
2. Make sure you deployed with "Who has access: Anyone"
3. Clear your browser cache and try again
4. Check the execution logs in Google Apps Script

### Issue: "Permission denied"

**Solution:** 
Redeploy with "Execute as: Me" and "Who has access: Anyone"

### Issue: Data not appearing in sheet

**Solutions:**
1. Check the Google Apps Script execution logs
2. Verify the SHEET_ID is correct
3. Make sure both sheets exist: "ChickenReports" and "Farmers"

## Testing the API

You can test if your API is working by opening this URL in a browser:
```
YOUR_WEB_APP_URL?method=GET
```

You should see:
```json
{"success":true,"message":"Chicken Farm Report API is running"}
```

## Key Changes Made

1. ✅ Added `doPost()` function to handle actual POST requests
2. ✅ Updated egg sizes from size0-5 to sizeS, sizeM, sizeL
3. ✅ Added helper functions for better error handling
4. ✅ Updated sheet headers to match new egg sizes
5. ✅ Improved data validation

## Need Help?

If you continue to have issues:
1. Check the Google Apps Script execution logs (View → Executions)
2. Verify your `.env.local` file has the correct URL
3. Make sure your Google Sheet has both required sheets
4. Try deploying as a completely new deployment (not an update)
