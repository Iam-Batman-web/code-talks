// app/api/health/route.js
// Health check endpoint to verify Supabase connectivity

export async function GET(request) {
  const diagnostics = {
    timestamp: new Date().toISOString(),
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || 'NOT SET',
    supabaseKeyPresent: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    tests: {}
  }

  // Test 1: Check environment variables
  diagnostics.tests.envVars = {
    status: process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'OK' : 'FAILED',
    message: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Environment variables are set' : 'Missing environment variables'
  }

  // Test 2: Try to fetch from Supabase REST API
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`
      const response = await fetch(url, {
        headers: {
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
        },
        timeout: 5000
      })

      diagnostics.tests.supabaseRestApi = {
        status: response.ok ? 'OK' : 'FAILED',
        statusCode: response.status,
        statusText: response.statusText,
        message: response.ok ? 'Supabase REST API is accessible' : `Failed with status ${response.status}`
      }
    } catch (error) {
      diagnostics.tests.supabaseRestApi = {
        status: 'ERROR',
        error: error.message,
        errorType: error.constructor.name,
        message: `Failed to connect: ${error.message}`
      }
    }
  }

  return Response.json(diagnostics)
}
