# ⚡ SUPABASE REST API FAILING? DO THIS NOW!

Your credentials are correct but REST API shows **"Failed to connect: fetch failed"**

## 🚀 THE FIX (2 MINUTES)

### Step 1: Go to Your Supabase Project
```
https://supabase.com/
→ Sign in
→ Click your project
```

### Step 2: LOOK FOR "PAUSED" BADGE
**At the top of your project, is there a PAUSED badge?**

![paused-badge-location]
Usually shows at top-right or top-left of the dashboard

### Step 3A: IF YOU SEE "PAUSED"
1. Click the **three-dot menu (⋯)**
2. Select **"Resume project"**
3. **Wait 2-3 minutes** for it to start
4. Check that all services show **green** status

### Step 3B: IF YOU DON'T SEE "PAUSED"
Check Settings → Status:
- Look at all services listed
- Do they show "Running" or "Active"?
- If any show "Offline" or "Initializing" → Wait 5 minutes and refresh

### Step 4: Restart Dev Server
```bash
# In your terminal:
Ctrl+C                    # Stop the server
npm run dev              # Start it again
# Wait for "Ready in..." message
```

### Step 5: Clear Browser Cache
```
Press: Ctrl+Shift+Del
Check all boxes
Click "Clear"
```

### Step 6: Test Again
```
Go to: http://localhost:3000/diagnostic
Click: "Refresh Diagnostics"
Check: REST API should now show ✓ green
```

## ✅ THAT'S IT!

If all these steps are done correctly, the "Failed to connect" error should be gone.

---

## 🤔 WHY THIS HAPPENS

**Free tier Supabase projects auto-pause after 1 week of inactivity.**

When paused:
- Database is offline
- REST API doesn't respond
- All services are frozen
- Your credentials are still correct, but the project isn't running

Resume the project → Everything works again!

---

## 🆘 STILL NOT WORKING?

1. **Is project truly resumed?**
   - Go back to Supabase → Check no PAUSED badge

2. **Did you wait long enough?**
   - Resuming takes 2-3 minutes
   - All services need to fully boot up

3. **Did you restart dev server?**
   - Must restart AFTER resuming project
   - Ctrl+C then npm run dev

4. **Did you clear browser cache?**
   - Ctrl+Shift+Del (select all boxes)
   - Not just Ctrl+R refresh!

If STILL failing after all this:
- Read: [SUPABASE_PAUSED_FIX.md](./SUPABASE_PAUSED_FIX.md)
- It has advanced troubleshooting

---

**When in doubt: Resume your Supabase project first! 🚀**
