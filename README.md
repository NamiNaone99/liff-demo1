# LIFF Demo App

A full-page LINE Frontend Framework (LIFF) application built with Next.js that displays LINE user profile data and LIFF context information.

## Features

- 🔐 **LINE Login Integration** - Secure authentication with LINE accounts
- 👤 **User Profile Display** - Shows LINE user profile with avatar, display name, and status
- 📱 **LIFF Context Information** - Displays environment details, chat type, and view type
- 💬 **Message Sending** - Send messages to LINE chat (when opened in LINE client)
- 🌐 **Cross-Platform Support** - Works on iOS, Android, and web browsers
- 🎨 **Responsive Design** - Beautiful UI with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- A LINE Developers account
- A LINE Channel (Messaging API)
- A LIFF app configured in LINE Developers Console

### Setup

1. **Clone and Install Dependencies**
   ```bash
   cd liff-demo1
   npm install
   ```

2. **Configure Environment Variables**
   
   Update the `.env.local` file with your LIFF ID:
   ```env
   NEXT_PUBLIC_LIFF_ID=your-liff-id-here
   ```

   To get your LIFF ID:
   - Go to [LINE Developers Console](https://developers.line.biz/)
   - Select your provider and channel
   - Go to LIFF tab
   - Create a new LIFF app or use existing one
   - Copy the LIFF ID

3. **Configure LIFF App Settings**
   
   In LINE Developers Console, configure your LIFF app:
   - **Endpoint URL**: Your deployed app URL (e.g., `https://yourdomain.com`)
   - **Size**: Full (recommended for this demo)
   - **Scope**: profile, openid
   - **Bot Link Feature**: On (optional)

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building and Deployment

Build for production:

```bash
npm run build
npm start
```

### Deployment Options

1. **Vercel** (Recommended)
   - Connect your GitHub repository to Vercel
   - Add your environment variables in Vercel dashboard
   - Deploy automatically on push

2. **Other Platforms**
   - Netlify, Heroku, or any platform supporting Next.js
   - Ensure environment variables are configured

## Project Structure

```
app/
├── components/          # React components
│   ├── UserProfile.tsx  # User profile display
│   └── LiffInfo.tsx     # LIFF context information
├── hooks/               # Custom React hooks
│   └── useLiff.ts       # LIFF state management
├── types/               # TypeScript type definitions
│   └── liff.ts          # LIFF-related interfaces
├── globals.css          # Global styles
├── layout.tsx           # Root layout
└── page.tsx             # Main application page
```

## Key Components

### useLiff Hook
Custom React hook that manages LIFF initialization, authentication state, and provides utility functions:
- `login()` - Initiate LINE login
- `logout()` - Log out from LINE
- `sendMessage()` - Send message to chat
- `openWindow()` - Open external URLs
- `closeWindow()` - Close LIFF window

### UserProfile Component
Displays LINE user information:
- Profile picture
- Display name
- User ID
- Status message

### LiffInfo Component
Shows LIFF environment details:
- Platform (iOS/Android/Web)
- Language settings
- LIFF SDK version
- Chat context information

## LIFF Features Demonstrated

- ✅ LIFF initialization and ready state
- ✅ User authentication and profile access
- ✅ Context information (chat type, view type)
- ✅ Environment detection (platform, client)
- ✅ Message sending (in LINE client)
- ✅ External link opening
- ✅ Window management

## Testing

### In Development
- Test in browser for basic functionality
- Use LIFF Inspector for debugging

### In LINE Client
1. Deploy your app to a public URL
2. Update LIFF endpoint URL in LINE Developers Console
3. Add LIFF app to your LINE Official Account
4. Test in LINE mobile app

## Common Issues

### LIFF ID Not Found
- Verify your LIFF ID in `.env.local`
- Ensure the LIFF app is published in LINE Developers Console

### Profile Access Denied
- Check LIFF app scopes include `profile` and `openid`
- Verify user has granted permissions

### Message Sending Fails
- Only works when opened in LINE client
- Ensure proper chat context

## Learn More

- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)
- [Next.js Documentation](https://nextjs.org/docs)
- [LINE Developers](https://developers.line.biz/)

## License

This project is for demonstration purposes. Check LINE's terms of service for production use.
