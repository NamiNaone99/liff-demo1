# Dev Mode Toggle Feature

## Overview

The LIFF app now includes a toggle between **Visitor Mode** (default) and **Developer Mode** to provide different user experiences.

## Modes

### 👁️ Visitor Mode (Default)
- **Primary Purpose**: Simple farm reporting interface
- **Features Shown**:
  - Welcome message with farm report title
  - Daily farm report form only
  - User login status (if logged in)
- **Target Users**: Farm workers, visitors, general users
- **Clean Interface**: Minimal distractions, focused on report submission

### 🔧 Developer Mode
- **Primary Purpose**: Full development and debugging interface
- **Features Shown**:
  - User profile information (LINE account details)
  - LIFF environment information (context, data, debugging info)
  - Daily farm report form
  - LIFF actions (send messages, open LINE app, close window)
  - Status indicators (LIFF ready, login status)
- **Target Users**: Developers, administrators, testers
- **Complete Interface**: All available features and debugging information

## Toggle Button

- **Location**: Top-right corner of the header, next to login/logout button
- **Visual States**:
  - Visitor Mode: Gray background with 👁️ Visitor
  - Dev Mode: Yellow background with 🔧 Dev
- **Functionality**: Click to switch between modes instantly

## Use Cases

### Visitor Mode
- Daily farm workers submitting reports
- Quick data entry without distractions
- Clean interface for non-technical users
- Production use for end users

### Developer Mode
- Testing LIFF functionality
- Debugging LINE integration
- Viewing user profile data
- Testing message sending features
- Checking environment variables and context

## Implementation Details

- State managed with `useState(false)` - defaults to visitor mode
- Conditional rendering based on `isDevMode` boolean
- Maintains all existing functionality
- No impact on form submission or data handling
- Responsive design maintained in both modes

## Benefits

1. **User Experience**: Simplified interface for regular users
2. **Development**: Full debugging capabilities when needed
3. **Flexibility**: Easy switching without code changes
4. **Production Ready**: Clean visitor interface for deployment
5. **Maintenance**: Single codebase for both experiences