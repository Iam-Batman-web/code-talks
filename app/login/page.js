// app/login/page.js
// Login page - handles user authentication
// Allows existing users to sign in with email and password

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from '@/lib/supabase'

/**
 * Login Page Component
 * Provides form for user authentication
 */
export default function LoginPage() {
  const router = useRouter()
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  
  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  /**
   * Handle form input changes
   * @param {Event} e - Input change event
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    // Clear error when user starts typing
    if (error) setError('')
  }

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate inputs
      if (!formData.email || !formData.password) {
        setError('Please fill in all fields')
        setLoading(false)
        return
      }

      // Attempt to sign in
      const { data, error: signInError } = await signIn(
        formData.email,
        formData.password
      )

      if (signInError) {
        // Handle authentication errors
        const errorMessage = signInError.message || ''
        
        if (errorMessage.includes('Invalid login credentials')) {
          setError('Invalid email or password')
        } else if (errorMessage.includes('Network error') || 
                   errorMessage.includes('Failed to sign in') ||
                   errorMessage.includes('Supabase is unreachable')) {
          setError('Connection failed. Please check your internet connection and try again.')
        } else if (errorMessage.includes('Too many requests')) {
          setError('Too many login attempts. Please wait a moment and try again.')
        } else {
          setError(errorMessage || 'An error occurred during login. Please try again.')
        }
        setLoading(false)
        return
      }

      // Success! Redirect to dashboard
      if (data?.user) {
        router.push('/dashboard')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('An unexpected error occurred. Please check your connection and try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg relative overflow-hidden px-4">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo and heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">CT</span>
            </div>
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-400">
            Login to continue your coding conversations
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="card space-y-6">
          {/* Error message */}
          {error && (
            <div className="bg-danger/10 border border-danger/50 text-danger px-4 py-3 rounded-lg animate-fade-in">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}

          {/* Email input */}
          <div>
            <label htmlFor="email" className="label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="you@example.com"
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          {/* Password input */}
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="input-field"
              placeholder="••••••••"
              required
              disabled={loading}
              autoComplete="current-password"
              minLength={6}
            />
          </div>

          {/* Forgot password link */}
          <div className="text-right">
            <Link 
              href="/forgot-password" 
              className="text-sm text-primary hover:text-primary-light transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Logging in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>

          {/* Divider */}
          <div className="divider"></div>

          {/* Sign up link */}
          <div className="text-center text-gray-400">
            Don't have an account?{' '}
            <Link 
              href="/register" 
              className="text-primary hover:text-primary-light font-medium transition-colors"
            >
              Sign up
            </Link>
          </div>
        </form>

        {/* Back to home */}
        <div className="text-center mt-6 space-y-2">
          <div>
            <Link 
              href="/" 
              className="text-sm text-gray-500 hover:text-gray-400 transition-colors"
            >
              ← Back to home
            </Link>
          </div>
          <div>
            <Link 
              href="/diagnostic" 
              className="text-sm text-yellow-500 hover:text-yellow-400 transition-colors"
            >
              🔧 Having trouble? Run diagnostics
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}