// app/page.js
// Landing page - first page users see when visiting CodeTalks
// Features hero section, feature highlights, and call-to-action

'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * Home/Landing Page Component
 * Showcases CodeTalks features and directs users to login/signup
 */
export default function HomePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  // Check if user is already logged in
  useEffect(() => {
    checkUser()
  }, [])

  /**
   * Check if user is authenticated and redirect to dashboard
   */
  async function checkUser() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Error checking session:', error)
        setIsLoading(false)
        return
      }

      if (session) {
        // User is logged in, redirect to dashboard
        router.push('/dashboard')
      } else {
        setIsLoading(false)
      }
    } catch (error) {
      console.error('Network error checking session:', error)
      // If there's a network error, still show the login page
      setIsLoading(false)
    }
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-bg relative overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">CT</span>
          </div>
          <span className="text-2xl font-display font-bold text-white">CodeTalks</span>
        </div>
        
        <div className="flex gap-4 items-center">
          <button 
            onClick={() => router.push('/login')}
            className="btn-ghost"
          >
            Login
          </button>
          <button 
            onClick={() => router.push('/register')}
            className="btn-primary"
          >
            Get Started
          </button>
          <button 
            onClick={() => router.push('/diagnostic')}
            className="text-gray-400 hover:text-gray-300 transition-colors p-2"
            title="Run diagnostics if login is failing"
          >
            🔧
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          {/* Main heading */}
          <h1 className="text-6xl md:text-7xl font-display font-bold mb-6 leading-tight">
            Chat. Code.{' '}
            <span className="text-gradient">Collaborate.</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Join programming language-specific rooms, share code, learn together, and build amazing things with developers worldwide.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={() => router.push('/register')}
              className="btn-primary text-lg px-8 py-4"
            >
              Start Chatting Now
            </button>
            <button 
              onClick={() => router.push('/login')}
              className="btn-secondary text-lg px-8 py-4"
            >
              I Have an Account
            </button>
          </div>

          {/* Feature badges */}
          <div className="flex flex-wrap gap-3 justify-center mt-12">
            <span className="badge badge-primary text-sm px-4 py-2">
              🔒 Secure & Private
            </span>
            <span className="badge badge-success text-sm px-4 py-2">
              ⚡ Real-time Chat
            </span>
            <span className="badge badge-warning text-sm px-4 py-2">
              🤖 AI Moderation
            </span>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="card hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Language-Specific Rooms</h3>
            <p className="text-gray-400">
              Join or create rooms dedicated to your favorite programming languages. Python, JavaScript, Java, C++, and more.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="card hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 bg-success/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Code Sharing & Syntax Highlighting</h3>
            <p className="text-gray-400">
              Share code snippets with beautiful syntax highlighting. Perfect for collaboration and debugging.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="card hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 bg-warning/20 rounded-lg flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Moderation</h3>
            <p className="text-gray-400">
              Keep discussions healthy and on-topic with intelligent AI moderation that detects and handles inappropriate content.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-8 text-center text-gray-500">
          <p>&copy; 2025 CodeTalks. Built for developers, by developers.</p>
        </div>
      </footer>
    </div>
  )
}