# Enhanced Google Apps Script Setup Guide
## Chicken Farm Reports with Individual User Sheets

### ✨ New Features

1. **Users Tab**: Comprehensive user management with configurable farm names
2. **Individual User Sheets**: Each user gets their own sheet for easier monitoring
3. **Enhanced User Data**: Display name, farm name, creation date, last active, total reports
4. **Auto Sheet Creation**: User sheets are created automatically when first report is submitted
5. **Backward Compatibility**: Still works with existing Farmers sheet

### 📊 Sheet Structure

#### 1. Users Sheet
- **LINE User ID**: Unique identifier from LINE
- **Display Name**: User's display name from LINE profile
- **Farm Name**: Configurable farm name (can be updated anytime)
- **Created At**: When user was first registered
- **Last Active**: Last time user submitted a report
- **Total Reports**: Count of all reports submitted by user
- **Is Active**: Whether user is currently active
- **Notes**: Admin notes about the user
- **Custom Fields**: Additional custom information

#### 2. AllReports Sheet
- Consolidated view of all reports from all users
- Same structure as before for backward compatibility

#### 3. Individual User Sheets (Auto-created)
- Named as `User_[first8chars]` (e.g., `User_U12345ab`)
- Contains only reports from that specific user
- Easy to monitor individual farm performance
- Headers formatted for better readability

### 🚀 Setup Instructions

1. **Create Google Apps Script Project**
   - Go to [script.google.com](https://script.google.com)
   - Click "New Project"
   - Replace default code with `ChickenFarmReports_Enhanced.gs`

2. **Create Google Sheets File**
   - Create a new Google Sheets file
   - Copy the Sheet ID from the URL
   - Update `SHEET_ID` in the script

3. **Initialize Sheets**
   - Run the `setupSheets()` function once to create all required sheets
   - Or let the script auto-create sheets when first used

4. **Deploy Web App**
   - Click "Deploy" > "New deployment"
   - Type: Web app
   - Execute as: Me
   - Who has access: Anyone
   - Click "Deploy"
   - Copy the web app URL

5. **Update LIFF App**
   - Update `VITE_GOOGLE_APPS_SCRIPT_URL` in your `.env.local`
   - Use the web app URL from step 4

### 🔧 API Endpoints

#### New Endpoints:
- `UPDATE_FARM_NAME`: Update user's farm name
- `GET_USER_INFO`: Get comprehensive user information

#### Enhanced Endpoints:
- `REGISTER_FARMER`: Now creates user in Users sheet + individual sheet
- `GET_ALL_FARMERS`: Returns enhanced user data
- Report submission now auto-creates individual user sheets

### 💡 Benefits

1. **Better Organization**: Each user has their own sheet
2. **Easier Monitoring**: Quickly view individual farm performance
3. **Configurable Farm Names**: Users can update farm names as needed
4. **Rich User Data**: Track user activity, report counts, registration dates
5. **Admin Notes**: Add notes about specific users or farms
6. **Scalable**: Handles many users efficiently with individual sheets

### 🔄 Migration from Old System

The enhanced script is fully backward compatible:
- Existing Farmers sheet data is preserved
- Old API calls continue to work
- Data is automatically migrated to new Users sheet structure
- No changes needed to existing LIFF app code

### 📱 User Experience Improvements

1. **Auto Registration**: Users are automatically registered when they submit their first report
2. **Farm Name Persistence**: Farm names are saved and remembered
3. **Individual Tracking**: Each user's data is organized in their own sheet
4. **Performance Monitoring**: Easy to track individual farm performance over time

### 🛠 Admin Features

1. **User Management**: View all users in the Users sheet
2. **Activity Tracking**: See when users were last active
3. **Report Counting**: Automatic count of reports per user
4. **Notes System**: Add administrative notes about users
5. **Bulk Operations**: Easy to perform operations on user data

### 📈 Monitoring Made Easy

Each user sheet includes:
- Farm information at the top
- Formatted headers with colors
- All reports chronologically organized
- Total eggs calculation
- Easy to read layout optimized for monitoring

### 🔐 Security

- Same security model as before
- User data is protected by Google Sheets permissions
- LINE User IDs are used as unique identifiers
- No sensitive data stored beyond what's necessary for farm reporting

This enhanced system makes it much easier to manage multiple farms and monitor individual performance while maintaining all the functionality of the original system.