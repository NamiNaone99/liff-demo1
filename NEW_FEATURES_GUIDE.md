# New Features Implementation Guide

## Overview
This document describes the new features added to the Chicken Farm Report system.

## Features Implemented

### 1. ✅ Updated Success Message
- **Changed**: "เลขนำโชคของคุณวันนี้" → "คุณบันทึกติดกันได้ ... วันแล้ว"
- **Increased Font Sizes**: Made the success popup more prominent with larger fonts
  - Success icon: 32x32 pixels
  - Title: text-5xl (3rem)
  - Consecutive days message: text-3xl (1.875rem) with bold styling
  - Buttons: text-lg with more padding

### 2. ✅ Farm Name System
- **Farmer Registration**: Connects farm names with LINE user IDs
- **Database Structure**: New "Farmers" sheet in Google Sheets with:
  - LINE User ID
  - Farm Name
  - Registration Date
  - Active Status
- **Automatic Display**: Farm name automatically appears on the main page when a registered user logs in
- **Form Pre-fill**: Reporter name field pre-fills with farm name for registered users

### 3. ✅ Admin Page (`/admin`)
- **Purpose**: Register farmers and manage the system
- **Features**:
  - Register new farmers with LINE User ID and farm name
  - View all registered farmers in a table
  - See registration dates and status
  - Refresh button to reload data
- **Access**: Available at `http://your-domain/admin`
- **UI**: Professional admin interface with form validation

### 4. ✅ Report History Page (`/history`)
- **Purpose**: Each farmer can view their own submission history
- **Features**:
  - Login required (automatically redirects if not logged in)
  - Shows consecutive days streak prominently
  - Statistics cards:
    - Total reports count
    - This month's reports
    - Latest report date
  - Detailed report list with:
    - Farm name and submission time
    - Total eggs collected
    - Feed, dead, sick, and total chicken counts
    - Breakdown by egg sizes
  - Sort by newest first
  - Refresh button
- **Access**: Available at `http://your-domain/history`
- **Navigation**: Link in header when logged in

### 5. ✅ Consecutive Days Tracking
- **Algorithm**: Calculates consecutive days from today backwards
- **Logic**: 
  - Checks if user submitted a report today
  - Goes back day by day counting consecutive submissions
  - Breaks on first missing day
- **Display**: Shows on success popup and history page
- **Storage**: No additional storage needed - calculates from existing reports

## Updated Google Apps Script

### New Script File: `ChickenFarmReports_Updated.gs`

The updated script includes:

1. **New Methods**:
   - `REGISTER_FARMER`: Register a new farmer
   - `GET_FARM_NAME`: Get farm name for a user
   - `GET_HISTORY`: Get report history for a user
   - `GET_ALL_FARMERS`: Get all registered farmers (admin)
   - `calculateConsecutiveDays()`: Calculate consecutive reporting days

2. **Two Sheets**:
   - `ChickenReports`: Stores all reports (with new User ID and Farm Name columns)
   - `Farmers`: Stores farmer registrations

3. **Enhanced Response**:
   - Returns `consecutiveDays` with each report submission
   - Returns detailed error messages

### Setup Instructions

1. **Create Google Sheets**:
   ```
   Sheet 1: ChickenReports
   Columns: Submission Time, Reporter Name, Timestamp, Size 0-5 Eggs, 
            Feed Volume, Dead Chickens, Current Count, Sick Count, 
            Sick Cause, User ID, Farm Name
   
   Sheet 2: Farmers
   Columns: LINE User ID, Farm Name, Registered At, Is Active
   ```

2. **Update Apps Script**:
   - Replace your existing script with `ChickenFarmReports_Updated.gs`
   - Update `SHEET_ID` with your Google Sheet ID
   - Redeploy as web app

3. **Environment Variables** (no changes needed):
   - `NEXT_PUBLIC_LIFF_ID`: Your LIFF app ID
   - `NEXT_PUBLIC_APPS_SCRIPT_URL`: Your Apps Script web app URL

## API Endpoints

### 1. Submit Report (POST)
```typescript
// Automatically includes userId if user is logged in
reportService.submitReport(report, userId);

// Response includes consecutiveDays
{
  success: true,
  message: "Report saved successfully",
  rowId: 123,
  consecutiveDays: 5
}
```

### 2. Register Farmer (REGISTER_FARMER)
```typescript
reportService.registerFarmer(lineUserId, farmName);

// Response
{
  success: true,
  message: "Farmer registered successfully"
}
```

### 3. Get Farm Name (GET_FARM_NAME)
```typescript
reportService.getFarmName(lineUserId);

// Response
{
  success: true,
  farmName: "Green Valley Farm"
}
```

### 4. Get Report History (GET_HISTORY)
```typescript
reportService.getReportHistory(lineUserId);

// Response
{
  success: true,
  reports: [...],
  consecutiveDays: 5
}
```

### 5. Get All Farmers (GET_ALL_FARMERS)
```typescript
reportService.getAllFarmers();

// Response
{
  success: true,
  farmers: [...]
}
```

## User Flow

### For New Farmers:
1. Admin registers farmer via `/admin` page
2. Farmer logs in with LINE
3. System automatically loads their farm name
4. Farm name appears on main page and pre-fills in form
5. After submission, sees consecutive days message
6. Can view history at `/history` page

### For Returning Farmers:
1. Log in with LINE
2. System shows farm name and greeting
3. Submit report
4. See updated consecutive days count
5. Check history anytime

## Pages Structure

```
/                  - Main page (report submission)
/admin             - Admin panel (farmer registration)
/history           - Report history (per user)
```

## Navigation
- **Main page header**: Shows "ประวัติ" (History) button when logged in
- **Admin page**: Link to go back to main page
- **History page**: Link to go back to main page

## Testing Checklist

- [ ] Submit report without login (should work, no consecutive days tracking)
- [ ] Submit report with login (should track consecutive days)
- [ ] Register farmer in admin page
- [ ] Check if farm name appears after login
- [ ] View history page (requires login)
- [ ] Check consecutive days calculation
- [ ] Submit on multiple days to test streak

## Future Enhancements (Optional)

1. **Authentication for Admin Page**: Add password protection
2. **Edit/Delete Reports**: Allow users to edit their reports
3. **Export to Excel**: Download history as Excel file
4. **Charts and Analytics**: Visual representation of farm data
5. **Push Notifications**: Remind users to submit daily reports
6. **Multiple Farms**: Allow one user to manage multiple farms
7. **Admin Dashboard**: Overview of all farms and statistics

## Troubleshooting

### Farm name not showing?
- Check if farmer is registered in admin page
- Verify LINE user ID matches

### Consecutive days showing 1 always?
- Check if User ID is being saved with reports
- Verify Google Apps Script is updated
- Check timezone settings in Apps Script

### History page empty?
- Ensure user is logged in
- Check if User ID column exists in Google Sheet
- Verify reports have User ID field populated

### Admin page not loading farmers?
- Check if Farmers sheet exists in Google Sheets
- Verify SHEET_ID in Apps Script is correct
- Check browser console for errors

## File Changes Summary

### New Files:
- `app/admin/page.tsx` - Admin panel
- `app/history/page.tsx` - Report history page
- `ChickenFarmReports_Updated.gs` - Updated Google Apps Script

### Modified Files:
- `app/page.tsx` - Added farm name display, history link, consecutive days
- `app/types/report.ts` - Added farmer profile types
- `app/services/reportService.ts` - Added new API methods
- `app/i18n/translations.ts` - Added success popup translations
- `app/components/ReportForm.tsx` - Added farmName prop

## Deployment

1. **Update Google Apps Script**:
   ```
   1. Open your Apps Script project
   2. Replace content with ChickenFarmReports_Updated.gs
   3. Update SHEET_ID
   4. Deploy as web app (new version)
   5. Copy new deployment URL if changed
   ```

2. **Deploy Next.js App**:
   ```bash
   npm run build
   # Deploy to your hosting platform (Vercel, etc.)
   ```

3. **Verify Environment Variables**:
   ```
   NEXT_PUBLIC_LIFF_ID=your-liff-id
   NEXT_PUBLIC_APPS_SCRIPT_URL=your-script-url
   ```

## Support

For issues or questions:
1. Check browser console for errors
2. Check Apps Script logs
3. Verify all environment variables
4. Ensure Google Sheets structure is correct
