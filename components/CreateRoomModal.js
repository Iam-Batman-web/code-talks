// components/CreateRoomModal.js
// Modal for creating new chat rooms
// Allows setting room name, description, language, and privacy settings

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * CreateRoomModal Component
 * Modal dialog for creating a new room
 * 
 * @param {Object} props - Component props
 * @param {Object} props.user - Current user object
 * @param {Function} props.onClose - Callback to close modal
 * @param {Function} props.onRoomCreated - Callback when room is created successfully
 */
export default function CreateRoomModal({ user, onClose, onRoomCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    language: 'JavaScript',
    isPrivate: false,
    accessCode: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Popular programming languages
  const languages = [
    'JavaScript',
    'Python',
    'Java',
    'C',
    'C++',
    'C#',
    'Go',
    'Rust',
    'PHP',
    'Ruby',
    'Swift',
    'Kotlin',
    'TypeScript',
    'SQL',
    'HTML/CSS',
    'Bash',
    'R',
    'MATLAB',
    'Scala',
    'Perl',
    'Haskell',
    'Other'
  ]

  /**
   * Handle form input changes
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
    if (error) setError('')
  }

  /**
   * Generate random access code
   */
  const generateAccessCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    setFormData({ ...formData, accessCode: code })
  }

  /**
   * Validate form inputs
   */
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Room name is required')
      return false
    }

    if (formData.name.length < 3) {
      setError('Room name must be at least 3 characters')
      return false
    }

    if (formData.isPrivate && !formData.accessCode.trim()) {
      setError('Access code is required for private rooms')
      return false
    }

    return true
  }

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError('')

    try {
      // Create the room
      const { data: newRoom, error: createError } = await supabase
        .from('rooms')
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          language: formData.language,
          is_private: formData.isPrivate,
          access_code: formData.isPrivate ? formData.accessCode : null,
          host_id: user.id
        })
        .select(`
          *,
          profiles (
            username,
            avatar_url
          )
        `)
        .single()

      if (createError) throw createError

      // Automatically join the room as a member
      const { error: joinError } = await supabase
        .from('room_members')
        .insert({
          room_id: newRoom.id,
          user_id: user.id,
          is_online: true
        })

      if (joinError) throw joinError

      // Success!
      onRoomCreated(newRoom)
    } catch (error) {
      console.error('Error creating room:', error)
      setError(error.message || 'Failed to create room. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-white">
            Create New Room
          </h2>
          <button
            onClick={onClose}
            className="btn-ghost p-2"
            disabled={loading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-danger/10 border border-danger/50 text-danger px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Room name */}
          <div>
            <label htmlFor="name" className="label">
              Room Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., Python Beginners Hub"
              required
              disabled={loading}
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="label">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="input-field resize-none"
              placeholder="What's this room about?"
              rows="3"
              disabled={loading}
              maxLength={500}
            />
          </div>

          {/* Programming Language */}
          <div>
            <label htmlFor="language" className="label">
              Programming Language <span className="text-danger">*</span>
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="input-field"
              required
              disabled={loading}
            >
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          {/* Private room toggle */}
          <div className="flex items-center gap-3 p-4 bg-dark-bg rounded-lg">
            <input
              type="checkbox"
              id="isPrivate"
              name="isPrivate"
              checked={formData.isPrivate}
              onChange={handleChange}
              className="w-5 h-5 rounded border-gray-700 text-primary focus:ring-primary focus:ring-offset-dark-bg"
              disabled={loading}
            />
            <div className="flex-1">
              <label htmlFor="isPrivate" className="text-sm font-medium text-white cursor-pointer">
                Private Room
              </label>
              <p className="text-xs text-gray-500">
                Require an access code to join
              </p>
            </div>
          </div>

          {/* Access code (shown only for private rooms) */}
          {formData.isPrivate && (
            <div>
              <label htmlFor="accessCode" className="label">
                Access Code <span className="text-danger">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="accessCode"
                  name="accessCode"
                  value={formData.accessCode}
                  onChange={handleChange}
                  className="input-field flex-1"
                  placeholder="Enter code or generate"
                  required={formData.isPrivate}
                  disabled={loading}
                  maxLength={20}
                />
                <button
                  type="button"
                  onClick={generateAccessCode}
                  className="btn-secondary whitespace-nowrap"
                  disabled={loading}
                >
                  Generate
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Share this code with people you want to invite
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Room</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}