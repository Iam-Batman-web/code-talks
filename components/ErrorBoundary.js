// components/ErrorBoundary.js
// Error boundary component to catch and display errors
// Shows helpful messages for common issues

'use client'

import { useEffect, useState } from 'react'

export default function ErrorBoundary({ children, fallback }) {
  const [hasError, setHasError] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const handleError = (event) => {
      console.error('Error caught:', event.error)
      setError(event.error)
      setHasError(true)
    }

    const handleRejection = (event) => {
      console.error('Promise rejection caught:', event.reason)
      setError(event.reason)
      setHasError(true)
    }

    window.addEventListener('error', handleError)
    window.addEventListener('unhandledrejection', handleRejection)

    return () => {
      window.removeEventListener('error', handleError)
      window.removeEventListener('unhandledrejection', handleRejection)
    }
  }, [])

  if (hasError && fallback) {
    return fallback(error)
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
        <div className="max-w-md">
          <div className="bg-danger/10 border border-danger/50 rounded-lg p-6">
            <h1 className="text-xl font-bold text-danger mb-2">Something went wrong</h1>
            <p className="text-gray-400 mb-4">
              An error occurred while loading the application.
            </p>
            <details className="bg-dark-bg rounded p-3 mb-4 text-sm text-gray-400">
              <summary className="cursor-pointer font-mono">Error details</summary>
              <pre className="mt-2 overflow-auto text-xs">{error?.toString()}</pre>
            </details>
            <p className="text-sm text-gray-500 mb-4">
              Please try:
            </p>
            <ul className="text-sm text-gray-400 space-y-2 mb-4">
              <li>• Refreshing the page</li>
              <li>• Clearing your browser cache</li>
              <li>• Checking your internet connection</li>
              <li>• Verifying NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local</li>
            </ul>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary w-full"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    )
  }

  return children
}
