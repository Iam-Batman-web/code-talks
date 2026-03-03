// app/register/page.js
// Registration page - handles new user signup
// Creates new account with email, password, and username

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signUp } from '@/lib/supabase'

/**
 * Register Page Component
 * Provides form for new user registration
 */
export default function RegisterPage() {
  const router = useRouter()
  
  // Form state
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  
  // UI state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(0)

  /**
   * Calculate password strength
   * @param {string} password - Password to evaluate
   * @returns {number} Strength score 0-3
   */
  const calculatePasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[^a-zA-Z\d]/.test(password)) strength++
    return Math.min(strength, 3)
  }

  /**
   * Handle form input changes
   * @param {Event} e - Input change event
   */
  const handleChange = (e) => {
    const { name, value } = e.target
    
    setFormData({
      ...formData,
      [name]: value
    })

    // Update password strength indicator
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value))
    }

    // Clear error when user starts typing
    if (error) setError('')
  }

  /**
   * Validate form inputs
   * @returns {boolean} True if valid, false otherwise
   */
  const validateForm = () => {
    // Check all fields are filled
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields')
      return false
    }

    // Validate username (alphanumeric, 3-20 chars)
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(formData.username)) {
      setError('Username must be 3-20 characters (letters, numbers, underscore only)')
      return false
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }

    // Check password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }

    // Check passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }

    return true
  }

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validate form
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Attempt to create account
      const { data, error: signUpError } = await signUp(
        formData.email,
        formData.password,
        formData.username
      )

      if (signUpError) {
        // Handle signup errors
        const errorMessage = signUpError.message || ''
        
        if (errorMessage.includes('already registered')) {
          setError('This email is already registered')
        } else if (errorMessage.includes('username')) {
          setError('Username is already taken')
        } else if (errorMessage.includes('Network error') || 
                   errorMessage.includes('Failed to sign up') ||
                   errorMessage.includes('Supabase is unreachable')) {
          setError('Connection failed. Please check your internet connection and try again.')
        } else if (errorMessage.includes('Too many requests')) {
          setError('Too many signup attempts. Please wait a moment and try again.')
        } else {
          setError(errorMessage || 'An error occurred during signup. Please try again.')
        }
        setLoading(false)
        return
      }

      // Success! Check if email confirmation is required
      if (data?.user && !data.session) {
        // Email confirmation required
        alert('Account created! Please check your email to verify your account.')
        router.push('/login')
      } else if (data?.session) {
        // Automatically logged in
        router.push('/dashboard')
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError('An unexpected error occurred. Please check your connection and try again.')
      setLoading(false)
    }
  }

  /**
   * Get password strength color and text
   */
  const getPasswordStrengthInfo = () => {
    const strengths = [
      { color: 'bg-danger', text: 'Weak' },
      { color: 'bg-warning', text: 'Fair' },
      { color: 'bg-primary', text: 'Good' },
      { color: 'bg-success', text: 'Strong' },
    ]
    return strengths[passwordStrength] || strengths[0]
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg relative overflow-hidden px-4 py-8">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Register Card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo and heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-2xl">CT</span>
            </div>
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">
            Join CodeTalks
          </h1>
          <p className="text-gray-400">
            Create your account and start collaborating
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="card space-y-5">
          {/* Error message */}
          {error && (
            <div className="bg-danger/10 border border-danger/50 text-danger px-4 py-3 rounded-lg animate-fade-in">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="text-sm">{error}</span>
              </div>
            </div>
          )}

          {/* Username input */}
          <div>
            <label htmlFor="username" className="label">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="input-field"
              placeholder="johndoe"
              required
              disabled={loading}
              autoComplete="username"
              pattern="[a-zA-Z0-9_]{3,20}"
            />
            <p className="text-xs text-gray-500 mt-1">
              3-20 characters, letters, numbers, and underscore only
            </p>
          </div>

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
              autoComplete="new-password"
              minLength={6}
            />
            {/* Password strength indicator */}
            {formData.password && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i <= passwordStrength ? getPasswordStrengthInfo().color : 'bg-dark-hover'
                      }`}
                    ></div>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  Password strength: {getPasswordStrengthInfo().text}
                </p>
              </div>
            )}
          </div>

          {/* Confirm password input */}
          <div>
            <label htmlFor="confirmPassword" className="label">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="input-field"
              placeholder="••••••••"
              required
              disabled={loading}
              autoComplete="new-password"
              minLength={6}
            />
          </div>

          {/* Terms and conditions */}
          <p className="text-xs text-gray-500">
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>

          {/* Divider */}
          <div className="divider"></div>

          {/* Login link */}
          <div className="text-center text-gray-400">
            Already have an account?{' '}
            <Link 
              href="/login" 
              className="text-primary hover:text-primary-light font-medium transition-colors"
            >
              Login
            </Link>
          </div>
        </form>

        {/* Back to home */}
        <div className="text-center mt-6">
          <Link 
            href="/" 
            className="text-sm text-gray-500 hover:text-gray-400 transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}