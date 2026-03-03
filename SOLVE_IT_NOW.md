# 🚨 YOUR SUPABASE PROJECT IS PAUSED - QUICK FIX

You have the correct credentials in `.env.local`, but the REST API test is failing with **"Failed to connect: fetch failed"**

## ✨ Root Cause

Your **Supabase project is PAUSED**. This is the most common cause!

**Why?** Free tier projects auto-pause after 1 week of inactivity.

**The Good News:** Resume it and everything works immediately!

---

## ⚡ INSTANT FIX (2 MINUTES)

### 1. Resume Project
```
Go to: https://supabase.com/
Click: Your project
Look for: PAUSED badge
Click: Three-dot menu (⋯)
Select: "Resume project"
Wait: 2-3 minutes
```

### 2. Restart Dev Server
```bash
Ctrl+C                # Stop
npm run dev          # Start again
```

### 3. Clear Browser Cache
```
Ctrl+Shift+Del
Check all boxes
Click "Clear"
```

### 4. Test
```
Go to: http://localhost:3000/diagnostic
Click: "Refresh Diagnostics"
```

✅ **Done!** REST API should now show green checkmark.

---

## 📚 DETAILED GUIDES

| Guide | Use When |
|-------|----------|
| **[INSTANT_FIX.md](./INSTANT_FIX.md)** | You want the fastest fix (2 min read) |
| **[SUPABASE_PAUSED_FIX.md](./SUPABASE_PAUSED_FIX.md)** | You want detailed steps (10 min read) |
| **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** | You want general troubleshooting |
| **[QUICK_FIX.md](./QUICK_FIX.md)** | You want all fixes at once |

---

## 🔍 HOW TO CHECK IF PROJECT IS PAUSED

1. Go to https://supabase.com/
2. Sign in
3. Look at your projects
4. See a **PAUSED** badge? That's the issue!

---

## ✅ CHECKLIST AFTER FIXING

After resuming the project and restarting dev server:

```
[ ] Project shows "Active" (no PAUSED badge)
[ ] All services show green/running status
[ ] Dev server restarted (npm run dev)
[ ] Browser cache cleared (Ctrl+Shift+Del)
[ ] Diagnostic page shows REST API ✓ green
[ ] Login works!
```

---

## 🎯 NEXT STEP RIGHT NOW

1. **Open https://supabase.com/**
2. **Look for PAUSED badge**
3. **Resume project**
4. **Wait 2-3 minutes**
5. **Restart dev server**
6. **Test again**

That's it! No complicated setup, just resume and restart.

---

**If it's not paused but still failing, read:**
→ [SUPABASE_PAUSED_FIX.md](./SUPABASE_PAUSED_FIX.md) (has all solutions)

Good luck! 🚀
