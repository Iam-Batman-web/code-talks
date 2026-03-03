# CodeTalks 💬

A real-time collaborative coding chat platform where developers can join programming language-specific rooms, share code, and collaborate with others worldwide.

## Features

✨ **Real-time Chat** - Instant messaging powered by Socket.io  
💻 **Code Sharing** - Built-in syntax highlighting for code blocks  
🎯 **Language Rooms** - Python, JavaScript, Java, and more!  
👥 **User Profiles** - Usernames, avatars, and bios  
🔒 **Private Rooms** - Create invite-only chat spaces  
⚡ **Live Members** - See who's online in each room  

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account (free at https://supabase.com/)

### Setup (5 minutes)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Supabase:**
   - Create a project at https://supabase.com/
   - Get your Project URL and anon key from Settings → API

3. **Configure environment:**
   - Create `.env.local` in the project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```

4. **Initialize database:**
   - In Supabase dashboard, go to SQL Editor
   - Create new query
   - Copy content from `database/schema.sql`
   - Paste and run in SQL Editor

5. **Start both servers:**

```bash
npm run dev
```

This file has been updated. See SETUP.md and TROUBLESHOOTING.md for complete instructions.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
