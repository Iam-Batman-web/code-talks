#!/usr/bin/env node

// verification-script.js
// Comprehensive verification of CodeTalks setup
// Run with: node verification-script.js

const fs = require('fs')
const path = require('path')

console.log('\n' + '='.repeat(60))
console.log('  CodeTalks Setup Verification Script')
console.log('='.repeat(60) + '\n')

let passCount = 0
let failCount = 0
let warningCount = 0

function passed(message) {
  console.log(`  ✓ ${message}`)
  passCount++
}

function failed(message) {
  console.log(`  ✗ ${message}`)
  failCount++
}

function warning(message) {
  console.log(`  ⚠ ${message}`)
  warningCount++
}

// Test 1: Check if .env.local exists
console.log('\n[1] Checking Environment Configuration')
console.log('-'.repeat(60))

const envPath = path.join(__dirname, '.env.local')
if (fs.existsSync(envPath)) {
  passed('.env.local file exists')
  
  // Read and check content
  const envContent = fs.readFileSync(envPath, 'utf8')
  
  if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL')) {
    passed('NEXT_PUBLIC_SUPABASE_URL is set')
    
    const urlMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)
    if (urlMatch) {
      const url = urlMatch[1].trim()
      passed(`URL value: ${url.substring(0, 30)}...`)
    }
  } else {
    failed('NEXT_PUBLIC_SUPABASE_URL is NOT set')
  }
  
  if (envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')) {
    passed('NEXT_PUBLIC_SUPABASE_ANON_KEY is set')
  } else {
    failed('NEXT_PUBLIC_SUPABASE_ANON_KEY is NOT set')
  }
} else {
  failed('.env.local file does NOT exist')
}

// Test 2: Check if node_modules exists
console.log('\n[2] Checking Dependencies')
console.log('-'.repeat(60))

const nodeModulesPath = path.join(__dirname, 'node_modules')
if (fs.existsSync(nodeModulesPath)) {
  passed('node_modules directory exists')
} else {
  failed('node_modules directory NOT found - Run: npm install')
}

// Test 3: Check package.json
console.log('\n[3] Checking Project Configuration')
console.log('-'.repeat(60))

const packagePath = path.join(__dirname, 'package.json')
if (fs.existsSync(packagePath)) {
  passed('package.json exists')
  
  try {
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
    
    if (packageJson.dependencies['@supabase/supabase-js']) {
      passed('Supabase library is installed')
    } else {
      failed('Supabase library NOT in dependencies')
    }
    
    if (packageJson.dependencies['next']) {
      passed('Next.js is installed')
    } else {
      failed('Next.js NOT found in dependencies')
    }
  } catch (e) {
    failed(`Error reading package.json: ${e.message}`)
  }
} else {
  failed('package.json NOT found')
}

// Test 4: Check if key app files exist
console.log('\n[4] Checking Application Files')
console.log('-'.repeat(60))

const filesToCheck = [
  'lib/supabase.js',
  'app/page.js',
  'app/login/page.js',
  'app/register/page.js',
  'app/dashboard/page.js',
  'app/diagnostic/page.js',
  'app/api/health/route.js'
]

filesToCheck.forEach(file => {
  const fullPath = path.join(__dirname, file)
  if (fs.existsSync(fullPath)) {
    passed(`${file} exists`)
  } else {
    warning(`${file} NOT found`)
  }
})

// Test 5: Check database files
console.log('\n[5] Checking Database Configuration')
console.log('-'.repeat(60))

const schemaPath = path.join(__dirname, 'database/schema.sql')
if (fs.existsSync(schemaPath)) {
  passed('database/schema.sql exists')
  const schemaContent = fs.readFileSync(schemaPath, 'utf8')
  const tableCount = (schemaContent.match(/CREATE TABLE/g) || []).length
  passed(`Schema defines ${tableCount} tables`)
} else {
  warning('database/schema.sql NOT found')
}

// Test 6: Summary
console.log('\n' + '='.repeat(60))
console.log('  Verification Summary')
console.log('='.repeat(60))
console.log(`  ✓ Passed:  ${passCount}`)
console.log(`  ✗ Failed:  ${failCount}`)
console.log(`  ⚠ Warnings: ${warningCount}`)
console.log('='.repeat(60) + '\n')

if (failCount === 0 && warningCount === 0) {
  console.log('✨ All checks passed! Your setup looks good.\n')
  console.log('Next steps:')
  console.log('  1. Resume your Supabase project (if paused)')
  console.log('  2. Run: npm run dev')
  console.log('  3. Run: node server.js (in another terminal)')
  console.log('  4. Go to: http://localhost:3000/diagnostic')
  console.log('')
} else if (failCount > 0) {
  console.log('⚠️  Please fix the failed checks above before continuing.\n')
} else {
  console.log('✅ Setup looks good, but check the warnings above.\n')
}
