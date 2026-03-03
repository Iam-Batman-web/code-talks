@echo off
REM CodeTalks - Quick Start Script for Windows
REM This script starts both the Next.js dev server and WebSocket server

echo.
echo ========================================
echo CodeTalks - Development Environment
echo ========================================
echo.

REM Check if Node is installed
node -v >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
npm -v >nul 2>&1
if errorlevel 1 (
    echo Error: npm is not installed!
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Check if .env.local exists
if not exist ".env.local" (
    echo.
    echo WARNING: .env.local not found!
    echo.
    echo You need to set up your environment variables:
    echo 1. Copy .env.example to .env.local
    echo 2. Add your Supabase URL and API key
    echo.
    echo Example:
    echo NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
    echo NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    echo.
    pause
)

echo.
echo Starting CodeTalks...
echo.
echo This will open two terminal windows:
echo 1. Next.js Dev Server (http://localhost:3000)
echo 2. WebSocket Server (http://localhost:3001)
echo.
pause

REM Start Node WebSocket server in one window
start cmd /k "node server.js"

REM Wait a moment for socket server to start
timeout /t 2 /nobreak

REM Start Next.js dev server in another window
start cmd /k "npm run dev"

echo.
echo Both servers started!
echo.
echo Next.js:    http://localhost:3000
echo WebSocket:  http://localhost:3001
echo.
echo To stop servers: Close the terminal windows
echo.
