// components/ChatArea.js
// Center chat area component - displays messages and input
// Handles real-time message updates and code block formatting

'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { io } from 'socket.io-client'
import Message from '@/components/Message'
import CodeBlockInput from '@/components/CodeBlockInput'

/**
 * ChatArea Component
 * Main chat interface with message list and input
 * 
 * @param {Object} props - Component props
 * @param {Object} props.room - Current room object
 * @param {Object} props.user - Current user object
 * @param {Object} props.userProfile - Current user's profile
 * @param {boolean} props.isMember - Whether current user has joined this room
 * @param {number} props.memberCount - Current number of members in the room
 * @param {Function} props.onJoinRoom - Callback to explicitly join a room
 * @param {Function} props.onLeaveRoom - Callback to explicitly leave a room
 * @param {Function} props.onToggleMembers - Callback to toggle members panel
 */
export default function ChatArea({ room, user, userProfile, isMember, memberCount, onJoinRoom, onLeaveRoom, onToggleMembers }) {
  const [messages, setMessages] = useState([])
  const [messageText, setMessageText] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCodeInput, setShowCodeInput] = useState(false)
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  const isHost = room && user && room.host_id === user.id

  // Socket ref
  const socketRef = useRef(null)

  // Load messages when room changes and user is a member
  useEffect(() => {
    if (room && isMember) {
      loadMessages()
    }
  }, [room?.id, isMember])

  // Clear messages when user leaves the room
  useEffect(() => {
    if (!isMember) {
      setMessages([])
    }
  }, [isMember])

  // Initialize Socket.io connection
  useEffect(() => {
    // Connect to WebSocket server
    socketRef.current = io('http://localhost:3001')

    socketRef.current.on('connect', () => {
      console.log('Connected to WebSocket server')
    })

    socketRef.current.on('connect_error', (err) => {
      console.error('WebSocket connection error:', err)
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  // Handle room joining and message listeners
  useEffect(() => {
    if (!room || !socketRef.current) return

    // Join the room
    socketRef.current.emit('join_room', room.id)

    // Listen for new messages
    const handleReceiveMessage = (message) => {
      console.log('Received message via socket:', message)
      setMessages(prev => {
        // Prevent duplicates
        if (prev.some(m => m.id === message.id)) return prev
        return [...prev, message]
      })
    }

    // Listen for deleted messages
    const handleMessageDeleted = (messageId) => {
      setMessages(prev => prev.filter(m => m.id !== messageId))
    }

    socketRef.current.on('receive_message', handleReceiveMessage)
    socketRef.current.on('message_deleted', handleMessageDeleted)

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave_room', room.id)
        socketRef.current.off('receive_message', handleReceiveMessage)
        socketRef.current.off('message_deleted', handleMessageDeleted)
      }
    }
  }, [room?.id])

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  /**
   * Scroll to bottom of messages
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  /**
   * Load messages for current room
   */
  async function loadMessages() {
    if (!room) return

    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        profiles (
          id,
          username,
          avatar_url
        )
      `)
      .eq('room_id', room.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error loading messages:', error)
      return
    }

    setMessages(data || [])
  }

  /**
   * Send a text message
   */
  async function handleSendMessage(e) {
    e.preventDefault()

    if (!messageText.trim() || !room || !user) return

    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          room_id: room.id,
          user_id: user.id,
          content: messageText.trim(),
          is_code: false
        })
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            avatar_url
          )
        `)
        .single()

      if (error) throw error

      // Emit to socket server
      if (socketRef.current) {
        socketRef.current.emit('send_message', data)
      }

      // Optimistically update UI (or just wait for socket if we wanted, but optimization is better)
      setMessages(prev => [...prev, data])

      setMessageText('')
    } catch (error) {
      console.error('Error sending message:', error)
      alert('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Send a code block message
   * @param {string} code - Code content
   * @param {string} language - Programming language
   */
  async function handleSendCode(code, language) {
    if (!code.trim() || !room || !user) return

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          room_id: room.id,
          user_id: user.id,
          content: code,
          is_code: true,
          code_language: language
        })
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            avatar_url
          )
        `)
        .single()

      if (error) throw error

      // Emit to socket server
      if (socketRef.current) {
        socketRef.current.emit('send_message', data)
      }

      setMessages(prev => [...prev, data])
      setShowCodeInput(false)
    } catch (error) {
      console.error('Error sending code:', error)
      alert('Failed to send code. Please try again.')
    }
  }

  /**
   * Delete a message
   * @param {string} messageId - Message UUID
   */
  async function handleDeleteMessage(messageId) {
    if (!confirm('Delete this message?')) return

    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId)

    if (error) {
      console.error('Error deleting message:', error)
      alert('Failed to delete message.')
    } else {
      // Emit delete event
      if (socketRef.current) {
        socketRef.current.emit('delete_message', { roomId: room.id, messageId })
      }
      // UI update is handled by listener or optimistically here
      setMessages(prev => prev.filter(m => m.id !== messageId))
    }
  }

  // Empty state - no room selected
  if (!room) {
    return (
      <div className="flex-1 flex items-center justify-center bg-dark-bg">
        <div className="text-center max-w-md px-4">
          <svg className="w-24 h-24 text-gray-700 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h2 className="text-2xl font-display font-bold text-white mb-3">
            Welcome to CodeTalks!
          </h2>
          <p className="text-gray-400 mb-6">
            Select a room from the sidebar to start chatting with developers worldwide.
          </p>
          <p className="text-gray-600 text-sm">
            Or create your own room to discuss your favorite programming language!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-dark-bg">
      {/* Room Header */}
      <div className="bg-dark-sidebar border-b border-gray-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">{room.name}</h2>
            <p className="text-sm text-gray-500">{room.description || `${room.language} discussion`}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Room language badge */}
          <span className="badge badge-primary">{room.language}</span>

          {/* Private flag */}
          {room.is_private && (
            <span className="badge badge-warning text-xs ml-1">Private</span>
          )}

          {/* Members count with toggle button */}
          <button
            onClick={onToggleMembers}
            className="flex items-center gap-2 btn-ghost"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span className="hidden sm:inline">
              {typeof memberCount === 'number' ? memberCount : room.member_count || 0}
            </span>
          </button>

          {/* Leave room button (only for non-host members) */}
          {isMember && !isHost && (
            <button
              type="button"
              onClick={() => onLeaveRoom && onLeaveRoom(room)}
              className="btn-ghost text-danger ml-2"
              title="Leave this room"
            >
              Leave
            </button>
          )}
        </div>
      </div>

      {/* If user has not joined the room yet, show join prompt instead of messages */}
      {!isMember ? (
        <div className="flex-1 flex items-center justify-center bg-dark-bg px-4">
          <div className="text-center max-w-md">
            <p className="text-gray-300 text-lg mb-3">
              Join this room to view messages and start chatting.
            </p>
            <p className="text-gray-500 text-sm mb-6">
              You can browse different rooms from the sidebar and choose the ones you want to join.
            </p>
            <button
              type="button"
              onClick={() => onJoinRoom && onJoinRoom(room)}
              className="btn-primary px-6 py-2"
            >
              Join Room
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Messages Area */}
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-6 space-y-4"
          >
            {messages.length === 0 ? (
              // Empty state
              <div className="text-center py-12">
                <p className="text-gray-500 mb-2">No messages yet</p>
                <p className="text-sm text-gray-600">Be the first to start the conversation!</p>
              </div>
            ) : (
              messages.map(message => (
                <Message
                  key={message.id}
                  message={message}
                  currentUserId={user.id}
                  isHost={room.host_id === user.id}
                  onDelete={handleDeleteMessage}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Area */}
          <div className="bg-dark-sidebar border-t border-gray-800 p-4 flex-shrink-0">
            {showCodeInput ? (
              <CodeBlockInput
                onSend={handleSendCode}
                onCancel={() => setShowCodeInput(false)}
                defaultLanguage={room.language}
              />
            ) : (
              <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                {/* Code block button */}
                <button
                  type="button"
                  onClick={() => setShowCodeInput(true)}
                  className="btn-ghost p-3 flex-shrink-0"
                  title="Send code block"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </button>

                {/* Text input */}
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    // Send on Enter (without Shift)
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage(e)
                    }
                  }}
                  placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
                  className="flex-1 bg-dark-bg border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  rows="2"
                  disabled={loading}
                />

                {/* Send button */}
                <button
                  type="submit"
                  disabled={loading || !messageText.trim()}
                  className="btn-primary p-3 flex-shrink-0"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </button>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  )
}