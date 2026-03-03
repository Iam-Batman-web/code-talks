// app/diagnostic/page.js
// Diagnostic page to help troubleshoot "Failed to fetch" errors

'use client'

import { useState, useEffect } from 'react'

export default function DiagnosticPage() {
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [supabaseCheck, setSupabaseCheck] = useState(null)

  useEffect(() => {
    checkHealth()
  }, [])

  async function checkHealth() {
    try {
      setLoading(true)
      const response = await fetch('/api/health')
      const data = await response.json()
      setHealth(data)

      // Try direct Supabase connection
      await checkSupabaseDirect()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function checkSupabaseDirect() {
    try {
      const supabaseUrl = localStorage.getItem('supabaseUrl') || process.env.NEXT_PUBLIC_SUPABASE_URL
      const response = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: {
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        }
      })

      setSupabaseCheck({
        status: response.ok ? 'SUCCESS' : 'FAILED',
        statusCode: response.status,
        message: response.ok ? 'Supabase is reachable' : `Supabase returned ${response.status}`
      })
    } catch (err) {
      setSupabaseCheck({
        status: 'ERROR',
        error: err.message,
        message: `Cannot reach Supabase: ${err.message}`
      })
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">🔧 CodeTalks Diagnostic</h1>
          <p className="text-gray-400">Test your application setup and Supabase connectivity</p>
        </div>

        {/* Navigation */}
        <div className="mb-8">
          <a href="/" className="text-primary hover:text-primary-light">
            ← Back to Home
          </a>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Health Check Section */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-2xl font-bold mb-4">Server Health Check</h2>

            {loading && (
              <div className="text-gray-400">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin inline-block mr-2"></div>
                Running diagnostics...
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded">
                Error: {error}
              </div>
            )}

            {health && (
              <div className="space-y-4">
                <div className="text-sm text-gray-500">
                  Timestamp: {health.timestamp}
                </div>

                {/* Supabase URL */}
                <div className="border-t border-gray-800 pt-4">
                  <h3 className="font-semibold mb-2">Supabase URL:</h3>
                  <div className="bg-gray-800 p-3 rounded text-sm font-mono break-all">
                    {health.supabaseUrl === 'NOT SET' ? (
                      <span className="text-red-400">NOT SET - Check .env.local</span>
                    ) : (
                      <span className="text-green-400">{health.supabaseUrl}</span>
                    )}
                  </div>
                </div>

                {/* API Key */}
                <div className="border-t border-gray-800 pt-4">
                  <h3 className="font-semibold mb-2">Supabase API Key:</h3>
                  <div className="bg-gray-800 p-3 rounded">
                    {health.supabaseKeyPresent ? (
                      <span className="text-green-400">✓ Present and configured</span>
                    ) : (
                      <span className="text-red-400">✗ NOT SET - Check .env.local</span>
                    )}
                  </div>
                </div>

                {/* Environment Variables */}
                <div className="border-t border-gray-800 pt-4">
                  <h3 className="font-semibold mb-2">Environment Variables</h3>
                  <div className={`p-4 rounded ${
                    health.tests.envVars.status === 'OK' ? 'bg-green-500/10' : 'bg-red-500/10'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={health.tests.envVars.status === 'OK' ? 'text-green-400' : 'text-red-400'}>
                        {health.tests.envVars.status === 'OK' ? '✓' : '✗'}
                      </span>
                      <span className="font-mono">{health.tests.envVars.message}</span>
                    </div>
                  </div>
                </div>

                {/* Supabase REST API */}
                <div className="border-t border-gray-800 pt-4">
                  <h3 className="font-semibold mb-2">Supabase REST API</h3>
                  <div className={`p-4 rounded ${
                    health.tests.supabaseRestApi.status === 'OK' ? 'bg-green-500/10' : 
                    health.tests.supabaseRestApi.status === 'ERROR' ? 'bg-red-500/10' : 'bg-yellow-500/10'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={
                        health.tests.supabaseRestApi.status === 'OK' ? 'text-green-400' :
                        health.tests.supabaseRestApi.status === 'ERROR' ? 'text-red-400' : 'text-yellow-400'
                      }>
                        {health.tests.supabaseRestApi.status === 'OK' ? '✓' : '✗'}
                      </span>
                      <span className="font-mono">{health.tests.supabaseRestApi.message}</span>
                    </div>
                    
                    {health.tests.supabaseRestApi.statusCode && (
                      <div className="text-sm text-gray-400 ml-6 font-mono">
                        Status Code: {health.tests.supabaseRestApi.statusCode}
                      </div>
                    )}
                    
                    {health.tests.supabaseRestApi.error && (
                      <div className="text-sm text-red-400 ml-6 font-mono">
                        Error: {health.tests.supabaseRestApi.error}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Retry Button */}
            <button
              onClick={checkHealth}
              className="mt-6 px-6 py-2 bg-primary hover:bg-primary-light text-white rounded transition-colors"
            >
              Refresh Diagnostics
            </button>
          </div>

          {/* Troubleshooting Guide */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-2xl font-bold mb-4">Troubleshooting Guide</h2>

            <div className="space-y-4">
              <div className="border-l-4 border-red-500 pl-4">
                <h3 className="font-semibold text-red-400 mb-1">❌ Environment Variables NOT SET</h3>
                <p className="text-gray-400 text-sm mb-2">Your .env.local file is missing Supabase credentials.</p>
                <ol className="list-decimal list-inside text-sm text-gray-400 space-y-1">
                  <li>Go to <a href="https://supabase.com/" className="text-primary hover:underline" target="_blank">supabase.com</a></li>
                  <li>Sign in to your project</li>
                  <li>Go to Settings → API</li>
                  <li>Copy Project URL and anon key</li>
                  <li>Create or edit `.env.local` in your project root:
                    <pre className="bg-gray-800 p-2 mt-1 text-xs overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here`}
                    </pre>
                  </li>
                  <li>Restart your dev server</li>
                </ol>
              </div>

              <div className="border-l-4 border-red-500 pl-4">
                <h3 className="font-semibold text-red-400 mb-1">❌ Supabase REST API FAILED</h3>
                <p className="text-gray-400 text-sm mb-2">Your Supabase project isn't responding. This usually means the project is paused.</p>
                <ol className="list-decimal list-inside text-sm text-gray-400 space-y-1">
                  <li>Go to <a href="https://supabase.com/" className="text-primary hover:underline" target="_blank">supabase.com</a> and click your project</li>
                  <li><strong>Check if there's a "PAUSED" badge</strong> on your project - this is the main issue!</li>
                  <li>If paused, click the menu and select "Resume project"</li>
                  <li>Wait 2-3 minutes for the project to fully start up</li>
                  <li>Check Settings → Status to verify all services show green</li>
                  <li>Restart your dev server (Ctrl+C then npm run dev)</li>
                  <li>Clear browser cache (Ctrl+Shift+Del) and refresh diagnostic page</li>
                  <li>See <code className="bg-gray-800 px-2 py-1">INSTANT_FIX.md</code> for fastest solution (2 minutes)</li>
                  <li>See <code className="bg-gray-800 px-2 py-1">SUPABASE_PAUSED_FIX.md</code> for detailed step-by-step</li>
                </ol>
              </div>

              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-green-400 mb-1">✓ Everything Looks Good!</h3>
                <p className="text-gray-400 text-sm">If diagnostics pass but login still fails:</p>
                <ul className="list-disc list-inside text-sm text-gray-400 space-y-1">
                  <li>Clear browser cache: DevTools → Application → Clear Storage</li>
                  <li>Try incognito/private browser window</li>
                  <li>Make sure database schema is initialized (run schema.sql)</li>
                  <li>Check browser console (F12) for specific error messages</li>
                  <li>See <code className="bg-gray-800 px-2 py-1">TROUBLESHOOTING.md</code> for more details</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-blue-400">Next Steps</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-300">
              <li>Ensure diagnostics show all green checkmarks</li>
              <li>Verify .env.local contains correct Supabase credentials</li>
              <li>Run database schema setup: Copy `database/schema.sql` to Supabase SQL Editor</li>
              <li>Restart your dev server after changing .env.local</li>
              <li>Clear browser cache and try login again</li>
              <li>Check console (F12) for any JavaScript errors</li>
            </ol>
          </div>

          {/* Quick Links */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <h2 className="text-2xl font-bold mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a href="https://supabase.com/" target="_blank" className="block p-4 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 hover:border-primary transition">
                <div className="font-semibold text-primary">Supabase Dashboard</div>
                <div className="text-sm text-gray-400">Get your project credentials</div>
              </a>
              <a href="/login" className="block p-4 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 hover:border-primary transition">
                <div className="font-semibold text-primary">Try Login Again</div>
                <div className="text-sm text-gray-400">Complete the login form</div>
              </a>
              <a href="https://supabase.com/docs" target="_blank" className="block p-4 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 hover:border-primary transition">
                <div className="font-semibold text-primary">Supabase Docs</div>
                <div className="text-sm text-gray-400">Read the documentation</div>
              </a>
              <a href="/" className="block p-4 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 hover:border-primary transition">
                <div className="font-semibold text-primary">Back to Home</div>
                <div className="text-sm text-gray-400">Return to landing page</div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
