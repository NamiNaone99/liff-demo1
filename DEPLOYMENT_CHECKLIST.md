# 🚀 Deployment Checklist

## Before Deployment

### 1. Google Apps Script Setup
- [ ] Open your Google Apps Script project at script.google.com
- [ ] Copy entire content from `ChickenFarmReports_Updated.gs`
- [ ] Replace existing code with new version
- [ ] Update `SHEET_ID` constant with your Google Sheet ID
- [ ] Verify both sheet names match:
  - `ChickenReports` (existing)
  - `Farmers` (new - create if doesn't exist)

### 2. Google Sheets Setup
- [ ] Open your Google Sheets file
- [ ] Check if `ChickenReports` sheet exists
- [ ] Create new sheet named `Farmers` if it doesn't exist
- [ ] Add headers to `Farmers` sheet:
  ```
  LINE User ID | Farm Name | Registered At | Is Active
  ```
- [ ] Add new columns to `ChickenReports` sheet (at the end):
  ```
  User ID | Farm Name
  ```

### 3. Deploy Apps Script
- [ ] Click "Deploy" → "New deployment"
- [ ] Type: Web app
- [ ] Execute as: Me
- [ ] Who has access: Anyone
- [ ] Click "Deploy"
- [ ] Copy the deployment URL
- [ ] Update `NEXT_PUBLIC_APPS_SCRIPT_URL` in your .env file

### 4. Test Apps Script
- [ ] Open deployment URL in browser
- [ ] Should see: `{"success":true,"message":"Chicken Farm Report API is running"}`

## Next.js Deployment

### 1. Local Testing
```bash
# Install dependencies (if needed)
npm install

# Build the project
npm run build

# Test locally
npm run dev
```

### 2. Test Each Feature
- [ ] Submit a report (check if consecutive days works)
- [ ] Open `/admin` page
- [ ] Register a test farmer
- [ ] Verify farmer appears in list
- [ ] Login with LINE
- [ ] Check if farm name appears (if registered)
- [ ] Click "ประวัติ" button
- [ ] Verify history page shows reports
- [ ] Check consecutive days counter

### 3. Deploy to Production
```bash
# Build for production
npm run build

# Deploy (depending on your platform)
# Vercel:
vercel --prod

# Or other platforms:
# Follow your hosting provider's instructions
```

### 4. Environment Variables
Verify these are set in production:
- [ ] `NEXT_PUBLIC_LIFF_ID` - Your LIFF app ID
- [ ] `NEXT_PUBLIC_APPS_SCRIPT_URL` - Your Apps Script URL

## Post-Deployment Testing

### Test Flow 1: New Farmer Registration
1. [ ] Open `https://your-domain.com/admin`
2. [ ] Enter a test LINE User ID (e.g., U1234567890abcdef)
3. [ ] Enter farm name (e.g., Test Farm)
4. [ ] Click register
5. [ ] Verify success message
6. [ ] Check Google Sheets `Farmers` sheet
7. [ ] Verify new row was added

### Test Flow 2: Report Submission
1. [ ] Open main page
2. [ ] Login with LINE
3. [ ] Fill report form
4. [ ] Submit
5. [ ] Check success popup shows consecutive days
6. [ ] Verify Google Sheets has new row with User ID

### Test Flow 3: View History
1. [ ] Login with LINE
2. [ ] Click "📊 ประวัติ" button
3. [ ] Verify reports are displayed
4. [ ] Check consecutive days counter
5. [ ] Try refresh button

### Test Flow 4: Farm Name Display
1. [ ] Register user in admin page (if not already)
2. [ ] Login with that LINE account
3. [ ] Verify farm name appears on main page
4. [ ] Check if form pre-fills with farm name
5. [ ] Submit report and verify farm name is saved

## Troubleshooting

### Issue: "Failed to fetch" error
**Solution:**
- Verify Apps Script URL is correct
- Check Apps Script deployment permissions (Anyone)
- Try redeploying Apps Script

### Issue: Farm name not showing
**Solution:**
- Verify user is registered in admin page
- Check LINE User ID matches exactly
- Look in Farmers sheet in Google Sheets

### Issue: Consecutive days always shows 1
**Solution:**
- Verify User ID column exists in Google Sheets
- Check if User ID is being saved with reports
- Verify timezone in Apps Script matches your location

### Issue: History page is empty
**Solution:**
- User must be logged in
- Reports must have User ID field
- Old reports (before update) won't show

### Issue: Admin page can't load farmers
**Solution:**
- Verify Farmers sheet exists
- Check sheet name matches exactly "Farmers"
- Verify SHEET_ID in Apps Script

## Performance Check

- [ ] Main page loads in < 3 seconds
- [ ] Report submission completes in < 5 seconds
- [ ] History page loads in < 3 seconds
- [ ] Admin page loads in < 3 seconds
- [ ] No console errors in browser
- [ ] No errors in Apps Script logs

## Security Notes

⚠️ **Important Security Considerations:**

1. **Admin Page**: Currently accessible to anyone
   - Consider adding password protection
   - Or restrict by LINE User ID
   - Or use separate admin LIFF app

2. **LINE User ID**: Sensitive information
   - Don't display full ID to users
   - Consider hashing or encryption

3. **Google Sheets**: Contains user data
   - Ensure proper access controls
   - Regular backups recommended

## Rollback Plan

If issues occur:

1. **Revert Apps Script:**
   - Go to Apps Script
   - View → Versions
   - Select previous version
   - Deploy that version

2. **Revert Next.js:**
   - Use your hosting platform's rollback feature
   - Or redeploy previous version

3. **Restore Google Sheets:**
   - If data was corrupted
   - Restore from backup
   - Or manually fix affected rows

## Success Criteria

Deployment is successful when:
- ✅ All pages load without errors
- ✅ Report submission works with consecutive days
- ✅ Admin page can register farmers
- ✅ History page shows user's reports
- ✅ Farm names display correctly
- ✅ No console errors
- ✅ Data saves to Google Sheets correctly

## Support & Documentation

Documentation files created:
- `NEW_FEATURES_GUIDE.md` - Comprehensive English guide
- `NEW_FEATURES_TH.md` - Thai language summary
- `CHANGES_SUMMARY.md` - Visual overview
- `DEPLOYMENT_CHECKLIST.md` - This file

For issues:
1. Check browser console (F12)
2. Check Apps Script logs
3. Review Google Sheets data
4. Refer to documentation files

---

**Ready to Deploy?** Follow this checklist step by step! ✨
