# CodeTalks - Development Setup Script for PowerShell
# Run this script to set up and start the development environment

param(
    [switch]$NoInstall,  # Skip npm install
    [switch]$Help        # Show help
)

if ($Help) {
    Write-Host @"
CodeTalks Development Setup Script

Usage:
    .\start-dev.ps1                 # Full setup and start
    .\start-dev.ps1 -NoInstall     # Skip npm install, just start servers
    .\start-dev.ps1 -Help          # Show this help message

Description:
    This script will:
    1. Check for Node.js and npm
    2. Install dependencies (unless -NoInstall is specified)
    3. Check for .env.local configuration
    4. Start the Next.js dev server
    5. Start the WebSocket server

Prerequisites:
    - Node.js 18+ installed
    - .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

For more information, see SETUP.md and TROUBLESHOOTING.md
"@
    exit 0
}

Write-Host @"
╔════════════════════════════════════════════════╗
║      CodeTalks - Development Environment      ║
╚════════════════════════════════════════════════╝
"@ -ForegroundColor Cyan

# Check Node.js
Write-Host "`nChecking prerequisites..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js is not installed!" -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

$nodeVersion = node -v
Write-Host "✓ Node.js installed: $nodeVersion" -ForegroundColor Green

# Check npm
if (!(Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: npm is not installed!" -ForegroundColor Red
    exit 1
}

$npmVersion = npm -v
Write-Host "✓ npm installed: $npmVersion" -ForegroundColor Green

# Install dependencies
if (-not $NoInstall) {
    if (!(Test-Path "node_modules")) {
        Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host "ERROR: npm install failed" -ForegroundColor Red
            exit 1
        }
        Write-Host "✓ Dependencies installed" -ForegroundColor Green
    }
    else {
        Write-Host "✓ Dependencies already installed" -ForegroundColor Green
    }
}

# Check .env.local
Write-Host "`nChecking configuration..." -ForegroundColor Yellow
if (!(Test-Path ".env.local")) {
    Write-Host @"
⚠ WARNING: .env.local not found

You need to set up your Supabase credentials:
1. Copy .env.example to .env.local
2. Edit .env.local with your Supabase credentials:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY

Get these values from: https://supabase.com/

Press Enter to continue...
"@ -ForegroundColor Yellow
    Read-Host
}
else {
    Write-Host "✓ .env.local configured" -ForegroundColor Green
}

# Start servers
Write-Host @"

Starting CodeTalks...

Two new PowerShell windows will open:
1. Next.js Dev Server (http://localhost:3000)
2. WebSocket Server (http://localhost:3001)

Press Ctrl+C in each window to stop the servers.
"@ -ForegroundColor Cyan

# Start WebSocket server in new window
Write-Host "`nStarting WebSocket server..." -ForegroundColor Yellow
$socketPath = Join-Path $PSScriptRoot "server.js"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& {Set-Location '$PSScriptRoot'; node server.js}"

# Wait a moment for socket server to initialize
Start-Sleep -Seconds 2

# Start Next.js dev server in new window
Write-Host "Starting Next.js dev server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& {Set-Location '$PSScriptRoot'; npm run dev}"

Write-Host @"

✓ Servers started!

📍 Access the application:
   - Next.js:    http://localhost:3000
   - WebSocket:  http://localhost:3001

📚 For help, see:
   - SETUP.md (setup instructions)
   - TROUBLESHOOTING.md (common issues)
   - LOGIN_FIX.md (login error fixes)

Made with ❤️ for developers
"@ -ForegroundColor Green
