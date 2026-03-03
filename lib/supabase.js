// lib/supabase.js
// Supabase client configuration for browser-side operations
// This handles authentication, real-time subscriptions, and database queries

import { createClient } from '@supabase/supabase-js'

/**
 * Validates that required environment variables are set
 * @throws {Error} If environment variables are missing
 */
function validateEnvVars() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url) {
    console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
    console.error('📝 Make sure .env.local exists with your Supabase URL')
    console.error('💡 Visit http://localhost:3000/diagnostic for help')
    throw new Error('Supabase URL is not configured')
  }

  if (!key) {
    console.error('❌ Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
    console.error('📝 Make sure .env.local exists with your Supabase API key')
    console.error('💡 Visit http://localhost:3000/diagnostic for help')
    throw new Error('Supabase API key is not configured')
  }

  console.log('✓ Supabase credentials found')
  return { url, key }
}

/**
 * Creates and returns a Supabase client instance
 * Used throughout the application for:
 * - User authentication (login, signup, logout)
 * - Real-time message subscriptions
 * - Database queries (rooms, messages, profiles)
 * - File uploads (avatars, attachments)
 * 
 * @returns {Object} Supabase client instance
 */
let supabaseInstance = null

function initSupabase() {
  if (supabaseInstance) return supabaseInstance

  try {
    console.log('🚀 Initializing Supabase client...')
    const { url, key } = validateEnvVars()
    
    console.log('📡 Connecting to:', url)
    
    supabaseInstance = createClient(url, key, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
    
    console.log('✓ Supabase client initialized successfully')
    
    // Log to troubleshoot issues
    if (typeof window !== 'undefined') {
      console.log('💡 Diagnostic page available at: http://localhost:3000/diagnostic')
    }
    
    return supabaseInstance
  } catch (error) {
    console.error('❌ Failed to initialize Supabase:', error.message)
    console.error('📝 Check your .env.local file')
    console.error('💡 Need help? Visit http://localhost:3000/diagnostic')
    throw error
  }
}

export const supabase = initSupabase()

/**
 * Helper function to get the current authenticated user
 * @returns {Promise<Object|null>} User object or null if not authenticated
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) {
      console.error('Error fetching user:', error)
      return null
    }
    return user
  } catch (error) {
    console.error('Network error fetching user:', error)
    return null
  }
}

/**
 * Helper function to get user profile data
 * @param {string} userId - The user's UUID
 * @returns {Promise<Object|null>} Profile object or null
 */
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }
  return data
}

/**
 * Sign up a new user with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @param {string} username - User's username
 * @returns {Promise<Object>} Result object with user data or error
 */
export async function signUp(email, password, username) {
  try {
    // Validate inputs
    if (!email || !password || !username) {
      return {
        data: null,
        error: new Error('Email, password, and username are required')
      }
    }

    console.log('📝 Attempting sign up for:', email)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        }
      }
    })

    if (error) {
      console.error('❌ Sign up error:', error.message)
      return { data: null, error }
    }

    console.log('✓ Sign up successful')
    return { data, error: null }
  } catch (error) {
    console.error('❌ Network error during sign up:', error)
    console.error('📝 Error details:', error.message)
    console.error('💡 Check your internet connection and visit http://localhost:3000/diagnostic')
    return {
      data: null,
      error: new Error('Failed to sign up: ' + error.message)
    }
  }
}

/**
 * Sign in an existing user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} Result object with user data or error
 */
export async function signIn(email, password) {
  try {
    // Validate inputs
    if (!email || !password) {
      return {
        data: null,
        error: new Error('Email and password are required')
      }
    }

    console.log('🔐 Attempting sign in for:', email)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('❌ Sign in error:', error.message)
      return { data: null, error }
    }

    console.log('✓ Sign in successful')
    return { data, error: null }
  } catch (error) {
    console.error('❌ Network error during sign in:', error)
    console.error('📝 Error details:', error.message)
    console.error('💡 Check your internet connection and visit http://localhost:3000/diagnostic')
    return {
      data: null,
      error: new Error('Failed to sign in: Network error or Supabase is unreachable. Check console for details.')
    }
  }
}

/**
 * Sign out the current user
 * @returns {Promise<Object>} Result object with error if any
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Sign out error:', error)
    }
    return { error }
  } catch (error) {
    console.error('Network error during sign out:', error)
    // Don't throw on sign out errors - user's session will expire anyway
    return { error: null }
  }
}