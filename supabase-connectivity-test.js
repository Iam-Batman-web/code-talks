#!/usr/bin/env node

// supabase-connectivity-test.js
// Tests if Supabase REST API is actually responding
// Run with: node supabase-connectivity-test.js

const fs = require('fs')
const path = require('path')

console.log('\n' + '='.repeat(70))
console.log('  Supabase REST API Connectivity Test')
console.log('='.repeat(70) + '\n')

// Read environment variables
const envPath = path.join(__dirname, '.env.local')
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local file not found!')
  process.exit(1)
}

const envContent = fs.readFileSync(envPath, 'utf8')
const urlMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)
const keyMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)

if (!urlMatch || !keyMatch) {
  console.log('❌ Missing Supabase credentials in .env.local!')
  process.exit(1)
}

const supabaseUrl = urlMatch[1].trim()
const supabaseKey = keyMatch[1].trim()

console.log('Configuration Loaded:')
console.log(`  URL: ${supabaseUrl}`)
console.log(`  Key: ${supabaseKey.substring(0, 20)}...`)
console.log('')

// Test 1: REST API Connectivity
console.log('[1] Testing REST API Connectivity')
console.log('-'.repeat(70))

const startTime = Date.now()
const testUrl = `${supabaseUrl}/rest/v1/`

console.log(`  Testing: ${testUrl}`)
console.log('  Sending GET request...\n')

fetch(`${supabaseUrl}/rest/v1/`, {
  method: 'GET',
  headers: {
    'apikey': supabaseKey,
    'Authorization': `Bearer ${supabaseKey}`,
  },
})
  .then(response => {
    const elapsed = Date.now() - startTime
    
    console.log(`  Response Status: ${response.status} ${response.statusText}`)
    console.log(`  Response Time: ${elapsed}ms`)
    
    if (response.status === 200 || response.status === 404) {
      console.log('  ✓ REST API is RESPONDING\n')
      testSupabaseClient()
    } else {
      console.log(`  ✗ Unexpected status code: ${response.status}\n`)
      testSupabaseClient()
    }
  })
  .catch(error => {
    const elapsed = Date.now() - startTime
    console.log(`  ✗ Connection FAILED`)
    console.log(`  Error: ${error.message}`)
    console.log(`  Elapsed: ${elapsed}ms\n`)
    testSupabaseClient()
  })

// Test 2: Supabase Client Initialization
function testSupabaseClient() {
  console.log('[2] Testing Supabase Client Initialization')
  console.log('-'.repeat(70))
  
  try {
    const supabaseModule = require('@supabase/supabase-js')
    const { createClient } = supabaseModule
    
    console.log('  ✓ Supabase module loaded')
    
    const client = createClient(supabaseUrl, supabaseKey)
    console.log('  ✓ Client created successfully')
    
    if (client.auth) {
      console.log('  ✓ Auth system initialized')
    } else {
      console.log('  ✗ Auth system failed to initialize')
    }
    
    if (client.rest) {
      console.log('  ✓ REST API client initialized')
    }
    
    console.log('')
    testAuthEndpoint()
  } catch (error) {
    console.log(`  ✗ Error: ${error.message}\n`)
    testAuthEndpoint()
  }
}

// Test 3: Auth Endpoint
function testAuthEndpoint() {
  console.log('[3] Testing Auth Endpoint')
  console.log('-'.repeat(70))
  
  const authUrl = `${supabaseUrl}/auth/v1/settings`
  console.log(`  Testing: ${authUrl}`)
  
  const startTime = Date.now()
  
  fetch(authUrl)
    .then(response => {
      const elapsed = Date.now() - startTime
      
      console.log(`  Status: ${response.status}`)
      console.log(`  Time: ${elapsed}ms`)
      
      if (response.status === 200) {
        console.log('  ✓ Auth service is RESPONDING\n')
      } else {
        console.log(`  ⚠ Auth service responded (${response.status})\n`)
      }
      
      testSignUpEndpoint()
    })
    .catch(error => {
      const elapsed = Date.now() - startTime
      console.log(`  ✗ Auth endpoint failed`)
      console.log(`  Error: ${error.message}`)
      console.log(`  Time: ${elapsed}ms\n`)
      
      testSignUpEndpoint()
    })
}

// Test 4: Sign Up Endpoint
function testSignUpEndpoint() {
  console.log('[4] Testing Sign Up Endpoint')
  console.log('-'.repeat(70))
  
  const signupUrl = `${supabaseUrl}/auth/v1/signup`
  console.log(`  Testing: ${signupUrl}`)
  
  const startTime = Date.now()
  
  fetch(signupUrl, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'test@connectivity-check.com',
      password: 'test123456',
    }),
  })
    .then(response => {
      const elapsed = Date.now() - startTime
      
      console.log(`  Status: ${response.status}`)
      console.log(`  Time: ${elapsed}ms`)
      
      const responseOk = response.status === 200 || 
                        response.status === 201 || 
                        response.status === 400 || // User might already exist
                        response.status === 422 // Validation error (expected)
      
      if (responseOk) {
        console.log('  ✓ Sign Up endpoint is RESPONDING\n')
      } else {
        console.log(`  ⚠ Unexpected response (${response.status})\n`)
      }
      
      printSummary()
    })
    .catch(error => {
      const elapsed = Date.now() - startTime
      console.log(`  ✗ Sign Up endpoint failed`)
      console.log(`  Error: ${error.message}`)
      console.log(`  Time: ${elapsed}ms\n`)
      
      printSummary()
    })
}

// Print Summary
function printSummary() {
  console.log('='.repeat(70))
  console.log('  Summary')
  console.log('='.repeat(70) + '\n')
  
  console.log('🔍 Interpretation Guide:\n')
  
  console.log('✓ All tests passed:')
  console.log('  → Your Supabase project is ACTIVE and RESPONDING')
  console.log('  → Login/Register should work without "Failed to fetch" errors')
  console.log('  → If still getting errors, check browser cache (Ctrl+Shift+Del)\n')
  
  console.log('✗ REST API or Auth endpoints failed:')
  console.log('  → Your Supabase project is likely PAUSED')
  console.log('  → Go to https://supabase.com/ and click "Resume project"')
  console.log('  → Wait 2-3 minutes for services to restart')
  console.log('  → Then run this test again\n')
  
  console.log('⚠ Some endpoints respond but others fail:')
  console.log('  → Services are partially starting up')
  console.log('  → Wait 2-3 minutes and try again\n')
  
  console.log('='.repeat(70) + '\n')
  
  console.log('Next verification step:')
  console.log('  npm run dev  # Start in Terminal 1')
  console.log('  node server.js  # Start in Terminal 2')
  console.log('  Open browser: http://localhost:3000/diagnostic\n')
}
