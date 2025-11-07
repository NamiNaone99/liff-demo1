# 🚀 Quick Setup Guide - Fix Spreadsheet Error

## Error You're Seeing
```
Failed to submit report: Server error: Exception: Unexpected error while getting the method or property openById on object SpreadsheetApp.
```

This means your Google Apps Script can't find the spreadsheet because the SHEET_ID is not configured.

## ✅ Quick Fix Steps

### Step 1: Create Your Google Sheet

1. Go to https://sheets.google.com
2. Click **"+ Blank"** to create a new spreadsheet
3. Name it: **"Chicken Farm Reports"**
4. Create two sheets (tabs at the bottom):
   - **"ChickenReports"** (for storing reports)
   - **"Farmers"** (for storing farmer registrations)

### Step 2: Get Your Sheet ID

From your Google Sheet URL:
```
https://docs.google.com/spreadsheets/d/1A2B3C4D5E6F7G8H9I0J/edit
                                       ↑ THIS IS YOUR SHEET_ID ↑
```

**Copy the long ID between `/d/` and `/edit`**

### Step 3: Update Google Apps Script

1. Go to https://script.google.com
2. Open your project (or create new one)
3. Find this line near the top:
   ```javascript
   const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
   ```
4. Replace it with YOUR actual ID:
   ```javascript
   const SHEET_ID = '1A2B3C4D5E6F7G8H9I0J'; // ← Your ID here
   ```

### Step 4: Save and Redeploy

1. Click **"Save"** (disk icon)
2. Click **"Deploy"** → **"New deployment"**
3. Settings:
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Click **"Deploy"**
5. Copy the new Web App URL
6. Update your `.env.local` file:
   ```
   NEXT_PUBLIC_APPS_SCRIPT_URL=YOUR_NEW_WEB_APP_URL
   ```

### Step 5: Test

1. Restart your dev server:
   ```powershell
   npm run dev
   ```
2. Try submitting a report again

## 📝 Example Sheet Setup

Your Google Sheet should look like this:

**Sheet 1: ChickenReports**
```
| Submission Time | Reporter Name | Timestamp | Size S Eggs | Size M Eggs | Size L Eggs | Feed Volume (kg) | Dead Chickens | Current Chicken Count | Sick Chickens | Sick Chicken Cause | User ID | Farm Name |
```

**Sheet 2: Farmers**
```
| LINE User ID | Farm Name | Registered At | Is Active |
```

The headers will be automatically created when you first run the script!

## ⚠️ Common Mistakes

1. ❌ Using the full URL instead of just the ID
2. ❌ Not having both "ChickenReports" and "Farmers" sheets
3. ❌ Not redeploying after changing the SHEET_ID
4. ❌ Not updating the .env.local with the new deployment URL

## 🧪 Test Your Setup

Open this URL in your browser (replace with your actual URL):
```
YOUR_WEB_APP_URL?method=GET
```

You should see:
```json
{"success":true,"message":"Chicken Farm Report API is running"}
```

If you see this, your setup is correct! ✅

## Need Help?

If you still get errors:
1. Check the Google Apps Script execution logs (View → Executions)
2. Make sure the SHEET_ID is exactly correct (no spaces, quotes correct)
3. Verify both sheets exist in your spreadsheet
4. Try creating a completely new deployment

---

**Quick Checklist:**
- [ ] Created Google Sheet with 2 tabs
- [ ] Copied Sheet ID from URL
- [ ] Updated SHEET_ID in Google Apps Script
- [ ] Saved the script
- [ ] Created new deployment
- [ ] Copied new Web App URL
- [ ] Updated .env.local
- [ ] Restarted npm dev server
- [ ] Tested with report submission
