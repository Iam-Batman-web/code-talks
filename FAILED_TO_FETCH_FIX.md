# CodeTalks - "Failed to Fetch" Error - Complete Fix Guide

## The Problem

You're seeing "Failed to fetch" errors when trying to log in or register. This happens when the browser cannot reach the Supabase server to authenticate.

## Quick Diagnosis

### Option 1: Use the Built-in Diagnostic Tool
1. Go to http://localhost:3000/diagnostic
2. Look at the test results
3. Follow the recommendations

### Option 2: Check the Console
1. Open your browser DevTools (F12)
2. Go to Console tab
3. Look for these messages:
   - ✓ Green checkmarks = Good
   - ✗ Red X marks = Problem
   - ❌ Error messages = Problem area

## Root Causes & Solutions

### Cause #1: Missing or Incorrect Environment Variables

**Symptoms:**
```
❌ Missing NEXT_PUBLIC_SUPABASE_URL
❌ Missing NEXT_PUBLIC_SUPABASE_ANON_KEY
```

**Fix:**
1. Check if `.env.local` file exists in project root
2. If it doesn't exist, create it:
   ```bash
   # In VS Code terminal or PowerShell
   New-Item .env.local
   ```

3. Open `.env.local` and check it contains:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJI...
   ```

4. If empty or incorrect:
   - Go to https://supabase.com/
   - Sign in to your project
   - Click Settings → API
   - Copy Project URL
   - Copy anon public key
   - Paste into `.env.local`

5. **Important:** Restart the dev server after changing `.env.local`
   - Stop: Ctrl+C in terminal
   - Start: `npm run dev`

### Cause #2: Supabase URL is Wrong

**Test if your URL is correct:**
1. In browser console, paste this:
   ```javascript
   fetch('https://mcspwrtrfzkjxovzkcbo.supabase.co/rest/v1/', {
     headers: {
       'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
     }
   }).then(r => console.log('Status:', r.status)).catch(e => console.error('Error:', e))
   ```

2. If you see `Status: 200` → URL is correct
3. If you see an error → URL is wrong or Supabase is down

### Cause #3: Supabase Server is Down or Unreachable

**Test connectivity:**
1. Try opening supabase.com in your browser
   - If it loads → Supabase is up
   - If it times out → Check internet connection

2. Check if firewall is blocking it:
   - Disable VPN if you have one
   - Disable Windows Defender Firewall temporarily
   - Try from a different network (mobile hotspot)

3. Check Supabase status:
   - Visit https://status.supabase.com/
   - Look for any outages or incidents

### Cause #4: Database Not Initialized

**Symptoms:**
- Login works (no fetch error)
- But you get "Invalid credentials" even with correct password

**Fix:**
1. Go to your Supabase project dashboard
2. Click "SQL Editor" on the left
3. Click "New Query"
4. Open `database/schema.sql` from your project file
5. Copy ALL the SQL code
6. Paste into Supabase SQL editor
7. Click "Run"
8. Wait for all queries to complete
9. Check for any red error messages

### Cause #5: Browser Cache Issue

**Sometimes the browser caches old/bad data**

**Clear cache:**
1. Open DevTools (F12)
2. Right-click the refresh button
3. Click "Empty cache and hard refresh"

Or use keyboard shortcut:
- Windows: Ctrl+Shift+Del
- Mac: Cmd+Shift+Del

### Cause #6: Next.js Not Reloaded After .env.local Change

**The dev server reads environment variables at startup**

**Fix:**
1. Stop the dev server (Ctrl+C)
2. Clear the .next cache folder:
   ```bash
   rmdir /s .next
   ```
3. Start dev server again:
   ```bash
   npm run dev
   ```

## Step-by-Step Debugging

### Step 1: Check Browser Console
```
F12 → Console tab
```
Look for these patterns:
- `❌ Missing NEXT_PUBLIC_SUPABASE_URL` → Fix: Add to .env.local
- `❌ Network error` → Fix: Check internet connection
- `Failed to fetch` → Fix: Check Supabase URL is correct

### Step 2: Check Server Console
Look at the terminal where `npm run dev` is running:
- Any red errors?
- Any warnings?
- Note any error messages

### Step 3: Run Diagnostics
```
http://localhost:3000/diagnostic
```
- Does "Supabase URL" show your URL?
- Is API Key marked "Present"?
- Do the tests pass (green checkmarks)?

### Step 4: Test Manually
In browser console, test Supabase directly:
```javascript
// Replace with YOUR values from .env.local
const url = "https://mcspwrtrfzkjxovzkcbo.supabase.co"
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

fetch(url + "/rest/v1/", {
  headers: { 'apikey': key }
})
.then(r => {
  console.log('✓ Supabase is reachable:', r.status)
  return r.json()
})
.catch(e => console.error('✗ Cannot reach Supabase:', e.message))
```

## Common Error Messages

### "Failed to fetch" or "TypeError: Failed to fetch"
This is a network error. Check:
- [ ] Internet connection working
- [ ] Supabase URL is correct in .env.local
- [ ] Dev server restarted after changing .env.local
- [ ] Supabase isn't down (check status.supabase.com)

### "AuthRetryableFetchError"
This means Supabase received your request but something went wrong:
- [ ] Check .env.local credentials
- [ ] Make sure database schema is initialized
- [ ] Check browser console for more details

### "Invalid login credentials"
- [ ] Email doesn't exist in database
- [ ] Password is wrong
- [ ] Account wasn't confirmed (check email)

### "Network error or Supabase is unreachable"
- [ ] Check internet connection
- [ ] Check Supabase URL in .env.local
- [ ] Try restarting dev server
- [ ] Try incognito/private browser window

## Quick Checklist

Before trying to login, verify ALL of these:

```
Environment Setup:
[ ] .env.local file exists
[ ] NEXT_PUBLIC_SUPABASE_URL is set
[ ] NEXT_PUBLIC_SUPABASE_ANON_KEY is set
[ ] Values are correct (from Supabase dashboard)

Server Setup:
[ ] npm install completed
[ ] npm run dev running without errors
[ ] node server.js running in separate terminal
[ ] Both show "Ready" or "running" message

Database Setup:
[ ] Logged into Supabase
[ ] Created project
[ ] Ran schema.sql in SQL Editor
[ ] No red errors in SQL Editor output

Browser Check:
[ ] Cleared cache (Ctrl+Shift+Del)
[ ] Using http://localhost:3000 (not 127.0.0.1)
[ ] Not behind VPN
[ ] Firewall allows localhost connections

Restart Check:
[ ] Changed .env.local → Restarted dev server
[ ] Still getting errors → Clear .next folder → Restart
```

## Advanced Debugging

### Check Network Requests
1. DevTools → Network tab
2. Try to login
3. Look for:
   - Requests to `https://...supabase.co`
   - Status should be 200 or similar
   - Red status = Failed request
   - Check "Response" tab for error details

### Check Local Storage
1. DevTools → Application tab
2. Click "Local Storage"
3. Click your localhost URL
4. Look for `sb-` prefixed keys
5. These store session data

### Enable Detailed Logging
Edit `lib/supabase.js` and change this line:
```javascript
// Look for this block and make sure logging is happening:
console.log('🚀 Initializing Supabase client...')
console.log('📡 Connecting to:', url)
console.log('✓ Supabase client initialized successfully')
```

## Final Nuclear Option

If nothing works, try this complete reset:

```bash
# 1. Stop servers
# Ctrl+C in both terminals

# 2. Clear caches
rmdir /s /q .next
rmdir /s /q node_modules
del package-lock.json

# 3. Reinstall
npm install

# 4. Check .env.local is correct
# Open .env.local and verify values

# 5. Restart
npm run dev
# In separate terminal:
node server.js

# 6. Clear browser cache
# F12 → Right-click refresh → Empty cache and hard refresh
```

## Still Not Working?

### Get More Help

1. **Visit Diagnostic Page:**
   - http://localhost:3000/diagnostic
   - Screenshot the results

2. **Check Console Messages:**
   - F12 → Console tab
   - Take note of any error messages

3. **Check Supabase Status:**
   - https://status.supabase.com/
   - Is there an outage?

4. **Read the Logs:**
   - Look at terminal where npm run dev is running
   - Look at terminal where node server.js is running
   - Any error messages?

5. **Read Detailed Guides:**
   - See `SETUP.md` for setup instructions
   - See `LOGIN_FIX.md` for what was fixed

6. **Contact Supabase:**
   - Email: support@supabase.io
   - Docs: https://supabase.com/docs

---

## Summary

The "Failed to fetch" error means your browser cannot reach Supabase. To fix it:

1. **Make sure .env.local exists** with correct Supabase credentials
2. **Restart npm run dev** after changing .env.local
3. **Check DNS/Internet connection** is working
4. **Run http://localhost:3000/diagnostic** to test connectivity
5. **Clear browser cache** with hard refresh (Ctrl+Shift+Del)
6. **Initialize database** by running schema.sql
7. **Check browser console** (F12) for specific error messages

Following these steps should resolve most "Failed to fetch" errors!

---

**📍 Need immediate help?** Go to **http://localhost:3000/diagnostic**
