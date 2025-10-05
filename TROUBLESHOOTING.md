# Troubleshooting Google Apps Script Connection

If you're getting "Failed to fetch" errors, here are the most common causes and solutions:

## 1. Google Apps Script Not Deployed Properly

### Check Deployment Status
1. Go to your Google Apps Script project
2. Click **Deploy** → **Manage deployments**
3. Ensure you have an active **Web app** deployment
4. The status should show as **Active**

### Re-deploy if Needed
1. Click **Deploy** → **New deployment**
2. Choose **Web app** type
3. Set **Execute as**: Me (your email)
4. Set **Who has access**: Anyone
5. Click **Deploy**
6. Copy the new URL and update your `.env.local`

## 2. Incorrect URL Format

Your Apps Script URL should look like:
```
https://script.google.com/macros/s/SCRIPT_ID/exec
```

**Common mistakes:**
- Using `/dev` instead of `/exec` (development vs production)
- Missing the `/exec` at the end
- Extra characters or spaces

## 3. CORS Issues

Google Apps Script should handle CORS automatically, but if you have issues:

1. Ensure the script is deployed as **Web app** (not as API executable)
2. Set access to **Anyone** (required for external web requests)
3. Make sure you're using `POST` for data submission

## 4. Script Permissions

### Grant Required Permissions
1. In Apps Script, run the `testSetup` function manually
2. Click **Review permissions**
3. Choose your Google account
4. Click **Advanced** → **Go to [Project Name] (unsafe)**
5. Click **Allow**

### Required Permissions
- Google Sheets (to write data)
- External requests (to receive web requests)

## 5. Google Sheet Issues

### Check Sheet ID
1. Open your Google Sheet
2. Copy the ID from the URL: `https://docs.google.com/spreadsheets/d/SHEET_ID/edit`
3. Verify it matches the `SHEET_ID` in your Apps Script

### Sheet Access
1. Ensure the sheet exists and is accessible
2. The script should create the sheet automatically if it doesn't exist
3. Check Apps Script logs for specific errors

## 6. Testing Steps

### Test in Apps Script Console
1. Open your Apps Script project
2. Select the `testSetup` function
3. Click **Run**
4. Check the execution log for errors

### Test the Web App URL
1. Open the Apps Script web app URL in a browser
2. You should see a JSON response like: `{"success":true,"message":"Chicken Farm Report API is running"}`
3. If you get an error page, the deployment isn't working

### Use the Connection Test Button
1. In your LIFF app, click **Test Connection**
2. Check the browser console for detailed error messages
3. Look for specific error details

## 7. Environment Variables

### Check Your .env.local
```env
NEXT_PUBLIC_LIFF_ID=your-liff-id
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

### Restart Development Server
After changing `.env.local`:
```bash
# Stop the dev server (Ctrl+C)
npm run dev
```

## 8. Network and Browser Issues

### Check Browser Console
1. Open Developer Tools (F12)
2. Go to Console tab
3. Try submitting a report
4. Look for detailed error messages

### Try Different Network
- Test on different WiFi/mobile network
- Some corporate networks block external scripts

### Browser Restrictions
- Try in an incognito/private window
- Disable browser extensions temporarily
- Clear browser cache

## 9. Common Error Messages

### "Failed to fetch"
- **Cause**: Network error, wrong URL, or CORS issue
- **Solution**: Check URL, test connection, verify deployment

### "HTTP error! status: 403"
- **Cause**: Permission denied
- **Solution**: Re-deploy with "Anyone" access, grant permissions

### "Could not open spreadsheet"
- **Cause**: Wrong Sheet ID or permissions
- **Solution**: Verify Sheet ID, check sheet access permissions

### "Script function not found"
- **Cause**: Code not saved or deployed
- **Solution**: Save script, create new deployment

## 10. Getting Help

If you're still having issues:

1. **Check Apps Script Logs**:
   - Go to **Executions** in Apps Script
   - Look for failed executions and error details

2. **Test with Sample Data**:
   - Use the `testSetup()` function in Apps Script
   - This will show if basic functionality works

3. **Verify Step by Step**:
   - Test the web app URL directly
   - Check permissions
   - Verify environment variables
   - Test network connectivity