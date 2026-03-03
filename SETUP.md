# CodeTalks - Setup & Quick Start Guide

Complete setup instructions for CodeTalks application.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (free at https://supabase.com/)
- Git (optional)

## Quick Start (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to https://supabase.com/ and sign in
2. Create a new project (or use an existing one)
3. In the project dashboard, go to **Settings** → **API**
4. Copy the **Project URL** and **anon public key**

### 3. Configure Environment Variables

1. In the project root, open or create `.env.local`
2. Add these lines:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
3. Save the file

### 4. Initialize Database

1. Go to your Supabase project dashboard
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Open `database/schema.sql` from this project
5. Copy ALL the SQL code
6. Paste it into the Supabase SQL editor
7. Click **Run**
8. Wait for completion (watch for any errors)

⚠️ **Important:** The schema setup is REQUIRED for login to work!

### 5. Start Development Servers

**Terminal 1 - Next.js Application:**
```bash
npm run dev
```
- Waits for: "Ready in X.XXs"
- Access: http://localhost:3000

**Terminal 2 - WebSocket Server:**
```bash
node server.js
```
- Should show: "WebSocket server running on port 3001"

### 6. Test the Application

1. Open http://localhost:3000 in your browser
2. Click "Get Started" to register a new account
3. Fill in username, email, and password
4. Click "Sign Up"
5. You should be redirected to the dashboard
6. Try creating a room or joining an existing one

---

## Troubleshooting

If you see "Failed to fetch" errors:

1. **Check .env.local exists** with correct credentials
2. **Verify database schema** is initialized in Supabase
3. **Restart both servers** after changing .env.local
4. **Clear browser cache** (DevTools → right-click refresh → empty cache)
5. **Check console errors** (Press F12 → Console tab)

See `TROUBLESHOOTING.md` for detailed solutions.

---

## Project Structure

```
codeTalks/
├── app/                    # Next.js pages
│   ├── page.js            # Home/landing page
│   ├── login/page.js      # Login page
│   ├── register/page.js   # Registration page
│   └── dashboard/page.js  # Main application
├── components/            # React components
├── lib/                   # Utilities and configs
│   └── supabase.js       # Supabase client
├── database/             # Database schema
│   └── schema.sql        # SQL to set up database
├── server.js             # WebSocket server
├── package.json          # Dependencies
└── .env.local           # Environment variables (create this)
```

---

## Key Features

- **Real-time Chat**: Socket.io powered messaging
- **Code Rooms**: Programming language-specific chat rooms
- **Syntax Highlighting**: Built-in code block support
- **User Profiles**: Username, avatar, bio
- **Private Rooms**: Create invite-only chat rooms
- **Member Management**: See who's online in each room

---

## Available Commands

```bash
# Development
npm run dev          # Start Next.js dev server

# Building for production
npm run build        # Build optimized bundle
npm start            # Run production server

# Linting
npm run lint         # Check code quality
```

---

## Environment Variables

Create `.env.local` with these variables:

```env
# Required: Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: Custom WebSocket server URL
# NEXT_PUBLIC_SOCKET_SERVER_URL=http://localhost:3001
```

---

## Common Issues & Solutions

### "Failed to fetch" on login
- Check .env.local exists with correct Supabase URL and key
- Verify database schema is initialized
- Restart dev server
- Clear browser cache

### "Cannot find module" error
- Run `npm install` again
- Delete `node_modules` folder and `.package-lock.json`
- Run `npm install`

### WebSocket server not connecting
- Make sure `node server.js` is running in a separate terminal
- Verify it's running on port 3001
- Check for firewall blocking localhost:3001

### Database errors
- Verify schema.sql was fully executed in Supabase
- Check Supabase SQL editor for error messages
- Make sure you used the anon key (not service key)

---

## Next Steps

1. **Customize**: Edit components and styling in `components/` and `app/`
2. **Database**: Modify schema.sql for your own tables
3. **Deploy**: Push to Vercel, Netlify, or your preferred host
4. **Scale**: Monitor Supabase usage and plan accordingly

---

## Support

- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Socket.io Docs**: https://socket.io/docs/

---

**Happy coding! 🚀**
