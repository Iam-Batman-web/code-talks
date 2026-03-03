# CodeTalks - Troubleshooting Guide

## ⚡ HAVING "Failed to fetch" ERRORS? START HERE!

**Try these immediately:**

1. **🔧 Run the Diagnostic Tool:**
   ```
   http://localhost:3000/diagnostic
   ```
   This automatically tests your setup and shows exactly what's wrong.

2. **If Supabase REST API is failing:**
   - You likely have a **PAUSED Supabase project**
   - Read [SUPABASE_PAUSED_FIX.md](./SUPABASE_PAUSED_FIX.md) - Step-by-step fix to resume your project
   - More details: [SUPABASE_REST_API_FIX.md](./SUPABASE_REST_API_FIX.md)

3. **📖 Read Detailed Solutions:**
   - [FAILED_TO_FETCH_FIX.md](./FAILED_TO_FETCH_FIX.md) - Complete fix guide with all possible causes

4. **✅ Quick Verification:**
   ```
   [ ] .env.local file exists
   [ ] NEXT_PUBLIC_SUPABASE_URL is set
   [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY is set
   [ ] Dev server restarted after changing .env.local
   [ ] npm run dev is running
   [ ] Browser cache cleared (Ctrl+Shift+Del)
   [ ] Database schema initialized (ran schema.sql)
   ```

---

## "Failed to fetch" Error - Solution Guide

This guide helps you fix the "Failed to fetch" errors and get login working.

### What causes "Failed to fetch" errors?

1. **Missing or incorrect Supabase credentials**
2. **Network connectivity issues**
3. **Supabase project not properly set up**
4. **Database not initialized with schema**
5. **CORS issues with Supabase**

---

## Step-by-Step Fix Guide

### Step 1: Verify Supabase Configuration

1. Open `.env.local` in your project root
2. Verify you have these two variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. If they're missing or incorrect:
   - Go to [https://supabase.com/](https://supabase.com/)
   - Sign in to your project
   - Click on "Settings" → "API"
   - Copy the **Project URL** (looks like `https://xxx.supabase.co`)
   - Copy the **anon public** key
   - Update `.env.local` with these values

### Step 2: Verify Network Connectivity

1. Check if Supabase is accessible:
   - Open browser DevTools (F12)
   - Go to Console tab
   - Paste this code and press Enter:
   ```javascript
   fetch('https://mcspwrtrfzkjxovzkcbo.supabase.co/rest/v1/', {
     headers: {
       'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jc3B3cnRyZnpranhvdnprY2JvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MzY2ODksImV4cCI6MjA4NTExMjY4OX0.qzIS0cW244MXVntcA24iCrDZ7VKkBirrs3c-8vRxr8Y'
     }
   }).then(r => console.log('Supabase OK:', r.status)).catch(e => console.error('Supabase Error:', e))
   ```
   - If you see "Supabase OK: 200", your connection is working
   - If you see an error, check your internet connection

### Step 3: Initialize Database Schema

The database must have the correct tables set up:

1. Go to your Supabase project at [https://supabase.com/](https://supabase.com/)
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy all content from `database/schema.sql` in your project
5. Paste it into the SQL Editor
6. Click "Run"
7. Wait for completion (check for errors)

### Step 4: Restart the Development Server

After making changes to `.env.local`:

1. Stop the Next.js development server (Press Ctrl+C in terminal)
2. Run: `npm run dev`
3. Wait for it to fully start
4. Open http://localhost:3000 in your browser

### Step 5: Clear Browser Cache

1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty cache and hard refresh"

---

## Detailed Error Messages & Solutions

### Error: "Supabase URL is not configured"

**Cause:** `NEXT_PUBLIC_SUPABASE_URL` environment variable is missing or not set.

**Solution:**
1. Make sure `.env.local` exists in the project root
2. Add: `NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co`
3. Restart the dev server

### Error: "Supabase API key is not configured"

**Cause:** `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variable is missing.

**Solution:**
1. Open `.env.local`
2. Add: `NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here`
3. Get the key from Supabase Dashboard → Settings → API → anon public
4. Restart the dev server

### Error: "Failed to sign in: Network error or Supabase is unreachable"

**Possible causes:**
- Supabase project is down
- Network firewall blocking Supabase
- Incorrect Supabase URL or key
- Database not initialized

**Solution:**
1. Verify Supabase URL is correct (from Step 1)
2. Verify Supabase API key is correct (from Step 1)
3. Check your internet connection
4. Make sure database schema is initialized (Step 3)
5. Try in an incognito/private browser window

### Error: "Invalid email or password"

**Cause:** User account doesn't exist or password is wrong.

**Solution:**
1. Make sure you've registered an account first (click "Get Started")
2. Use correct email and password
3. Check if email confirmation is required

---

## Quick Verification Checklist

Before testing login, make sure:

- [ ] `.env.local` contains `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `.env.local` contains `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Both values are correct (from Supabase dashboard)
- [ ] Database schema is initialized (run schema.sql)
- [ ] Dev server is running (`npm run dev`)
- [ ] Browser cache is cleared (hard refresh)
- [ ] No network firewalls blocking supabase.co
- [ ] Internet connection is stable

---

## Still Having Issues?

1. **Check the browser console (F12 → Console tab)** for specific error messages
2. **Check the terminal** where `npm run dev` is running for error logs
3. **Verify Supabase project status** at https://supabase.com/
4. **Try different browser** to rule out browser-specific issues
5. **Check .env.local file exists** and is NOT in .gitignore

---

## Environment File Setup

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here
```

---

## WebSocket Server (Socket.IO)

The application also uses WebSocket for real-time messages:

1. Start the socket server:
   ```bash
   node server.js
   ```
   
2. It runs on `http://localhost:3001` by default

3. Make sure both servers are running:
   - Next.js dev server: http://localhost:3000
   - WebSocket server: http://localhost:3001

If you want to run socket server on a different port, update `.env.local`:
```
NEXT_PUBLIC_SOCKET_SERVER_URL=http://localhost:3001
```

---

## Performance Tips

- Enable auto-refresh token in Supabase config (already done)
- Use persistent sessions (already enabled)
- For production, update CORS origins in Supabase Dashboard → Settings → Security

---

For more help, check the Supabase documentation: https://supabase.com/docs
