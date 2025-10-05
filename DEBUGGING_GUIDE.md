# LIFF App Debugging Guide

## Current Issue Resolution

### Problem: "Unexpected token 'm', "method=POS"... is not valid JSON"

This error occurs because Google Apps Script is trying to parse form data as JSON. The form data format looks like:
```
method=POST&data=%7B"name"%3A"test"...%7D
```

### Solution Applied

Updated the Google Apps Script `handlePost` function to properly handle both:
1. Form data format (data in `e.parameter.data`)
2. JSON body format (data in `e.postData.contents`)

## Step-by-Step Testing Process

### 1. Update Google Apps Script

1. Open your Google Apps Script project
2. Replace the entire content with the updated `ChickenFarmReports.gs` file
3. **Important**: Click "Deploy" → "New deployment" to create a new version
4. Copy the new deployment URL (it might change)
5. Update `.env.local` if the URL changed

### 2. Test Sequence

#### A. Test in Development
```bash
npm run dev
```
Open http://localhost:3000 and test the form

#### B. Test on Vercel
Open https://liff-demo1.vercel.app and test the form

### 3. Debug Information to Check

#### In Browser Developer Tools:
1. **Network Tab**: Check the actual request being sent
2. **Console Tab**: Look for any client-side errors
3. **Response**: Check the full response from Apps Script

#### In Google Apps Script:
1. **Logs**: Check `Executions` tab for detailed logs
2. **Error Messages**: Look for specific parsing errors

## Common Issues and Solutions

### Issue 1: "method=POS" error
- **Cause**: Apps Script trying to parse form data as JSON
- **Solution**: Updated handlePost function (already done)

### Issue 2: CORS Preflight (OPTIONS 405)
- **Cause**: Browser sends OPTIONS request before POST
- **Solution**: Using form data encoding (already implemented)

### Issue 3: Invalid JSON format
- **Cause**: Data encoding issues
- **Solution**: Proper URL encoding and JSON.stringify (already implemented)

## Testing Commands

### Quick Test Button
The app includes a "Test Submit" button that sends:
```json
{
  "name": "Test Farm",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "eggVolumes": {"0": 10, "1": 20, "2": 15, "3": 8, "4": 5, "5": 2},
  "feedVolumeKg": 25.5,
  "deadChickens": 2,
  "currentChickens": 148
}
```

### Manual Testing
1. Fill out the form with real data
2. Click "Submit Report"
3. Check for success/error messages

## Current Environment

- **LIFF ID**: 2008232078-9n8PvWlq
- **Apps Script URL**: https://script.google.com/macros/s/AKfycbzGE9VP1iKwSfXm8FYtuu-JBufAx6qtfGwMK0T6Mf93tNlMLdWY97Kmbl5VmHGaUPiu/exec
- **Deployment**: https://liff-demo1.vercel.app

## What to Do Next

1. **Update Apps Script**: Deploy the new code with proper form data handling
2. **Test**: Try both the test button and manual form submission
3. **Check Logs**: Review Google Apps Script execution logs
4. **Verify Sheet**: Confirm data appears in Google Sheets

## If Still Having Issues

Check these in order:
1. Apps Script deployment URL is correct in `.env.local`
2. Google Sheets has proper permissions
3. Apps Script has proper permissions
4. Network requests are reaching Apps Script (check Network tab)
5. Apps Script logs show the request processing (check Executions tab)