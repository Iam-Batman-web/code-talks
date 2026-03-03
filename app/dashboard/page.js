// app/dashboard/page.js
// Main dashboard - three-panel layout with rooms, chat, and members
// This is where users spend most of their time chatting and collaborating

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getCurrentUser, signOut } from '@/lib/supabase'
import Sidebar from '@/components/Sidebar'
import ChatArea from '@/components/ChatArea'
import MemberPanel from '@/components/MemberPanel'
import CreateRoomModal from '@/components/CreateRoomModal'

/**
 * Dashboard Page Component
 * Main application interface with rooms, chat, and members
 */
export default function DashboardPage() {
  const router = useRouter()

  // User state
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)

  // Room state
  const [rooms, setRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [roomMembers, setRoomMembers] = useState([])
  const [joinedRoomIds, setJoinedRoomIds] = useState([])

  // UI state
  const [loading, setLoading] = useState(true)
  const [showCreateRoom, setShowCreateRoom] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [membersOpen, setMembersOpen] = useState(true)

  // Initialize dashboard on mount
  useEffect(() => {
    initDashboard()
  }, [])

  /**
   * Initialize dashboard - check auth and load data
   */
  async function initDashboard() {
    try {
      // Check if user is authenticated
      const currentUser = await getCurrentUser()

      if (!currentUser) {
        // Not logged in, redirect to login
        router.push('/login')
        return
      }

      setUser(currentUser)

      // Load user profile and memberships in parallel
      try {
        await Promise.all([
          loadUserProfile(currentUser.id),
          loadUserMemberships(currentUser.id),
          loadRooms()
        ])
      } catch (dataError) {
        console.error('Error loading dashboard data:', dataError)
        // Continue with what we have instead of failing
      }

      setLoading(false)
    } catch (error) {
      console.error('Error initializing dashboard:', error)
      // On critical error, redirect to login
      setLoading(false)
      router.push('/login')
    }
  }

  /**
   * Load rooms that the current user has joined
   * @param {string} userId - User's UUID
   */
  async function loadUserMemberships(userId) {
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select('room_id')
        .eq('user_id', userId)

      if (error) {
        console.error('Error loading user memberships:', error)
        return
      }

      setJoinedRoomIds((data || []).map((m) => m.room_id))
    } catch (error) {
      console.error('Network error loading memberships:', error)
    }
  }

  /**
   * Load user profile from database
   * @param {string} userId - User's UUID
   */
  async function loadUserProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error loading profile:', error)
        return
      }

      setUserProfile(data)
    } catch (error) {
      console.error('Network error loading profile:', error)
    }
  }

  /**
   * Load all available rooms (public + user's private rooms)
   */
  async function loadRooms() {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select(`
          *,
          profiles (
            username,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading rooms:', error)
        return
      }

      setRooms(data || [])
    } catch (error) {
      console.error('Network error loading rooms:', error)
    }
  }

  /**
   * Join a room (create membership if needed)
   * @param {string} roomId - Room UUID
   */
  async function joinRoom(roomId) {
    if (!user) return

    // Check if already a member
    const { data: existing } = await supabase
      .from('room_members')
      .select('id')
      .eq('room_id', roomId)
      .eq('user_id', user.id)
      .single()

    if (existing) {
      // Already a member, just update online status
      await supabase
        .from('room_members')
        .update({
          is_online: true,
          last_seen: new Date().toISOString()
        })
        .eq('id', existing.id)
    } else {
      // Join the room
      await supabase
        .from('room_members')
        .insert({
          room_id: roomId,
          user_id: user.id,
          is_online: true
        })
    }

    // Track membership locally
    setJoinedRoomIds((prev) =>
      prev.includes(roomId) ? prev : [...prev, roomId]
    )

    // Optimistically update member count for this room
    setRooms((prev) =>
      prev.map((room) =>
        room.id === roomId
          ? { ...room, member_count: (room.member_count || 0) + (existing ? 0 : 1) }
          : room
      )
    )
  }

  /**
   * Leave a room (remove membership)
   * @param {string} roomId - Room UUID
   */
  async function leaveRoom(roomId) {
    if (!user) return

    try {
      // Delete the room membership
      const { error } = await supabase
        .from('room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', user.id)

      if (error) {
        console.error('Error leaving room:', error?.message || error)
        return
      }

      console.log('✓ Successfully left room:', roomId)

      // Update local membership tracking
      setJoinedRoomIds((prev) => prev.filter((id) => id !== roomId))

      // Remove the room from the rooms list entirely
      setRooms((prev) => prev.filter((room) => room.id !== roomId))

      // Clear members list and deselect room if this is the currently selected room
      if (selectedRoom?.id === roomId) {
        setRoomMembers([])
        setSelectedRoom(null)
      }

      // Broadcast to other users via WebSocket that this user left
      if (window.io) {
        window.io.emit('user_left_room', {
          roomId: roomId,
          userId: user.id,
          username: userProfile?.username || 'User',
          timestamp: new Date().toISOString()
        })
      }
    } catch (error) {
      console.error('Exception leaving room:', error)
    }
  }

  /**
   * Load members of the selected room
   * @param {string} roomId - Room UUID
   */
  async function loadRoomMembers(roomId) {
    const { data, error } = await supabase
      .from('room_members')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          avatar_url,
          bio
        )
      `)
      .eq('room_id', roomId)
      .order('is_online', { ascending: false })

    if (error) {
      console.error('Error loading members:', error)
      return
    }

    setRoomMembers(data || [])
  }

  /**
   * Handle room selection
   * @param {Object} room - Selected room object
   */
  async function handleRoomSelect(room) {
    setSelectedRoom(room)

    // Only load members if user has already joined this room,
    // otherwise RLS will prevent access.
    if (joinedRoomIds.includes(room.id)) {
      await loadRoomMembers(room.id)
    } else {
      setRoomMembers([])
    }
  }

  /**
   * Handle user explicitly joining a room
   * @param {Object} room - Room to join
   */
  async function handleJoinRoom(room) {
    if (!room || !user) return
    await joinRoom(room.id)
    await loadRoomMembers(room.id)
  }

  /**
   * Handle user explicitly leaving a room
   * @param {Object} room - Room to leave
   */
  async function handleLeaveRoom(room) {
    if (!room) return
    await leaveRoom(room.id)
  }

  /**
   * Handle user logout
   */
  async function handleLogout() {
    // Update online status before logging out
    if (selectedRoom && user) {
      await supabase
        .from('room_members')
        .update({
          is_online: false,
          last_seen: new Date().toISOString()
        })
        .eq('room_id', selectedRoom.id)
        .eq('user_id', user.id)
    }

    // Sign out
    await signOut()
    router.push('/login')
  }

  /**
   * Handle successful room creation
   * @param {Object} newRoom - Newly created room
   */
  function handleRoomCreated(newRoom) {
    setRooms([newRoom, ...rooms])
    setShowCreateRoom(false)
    handleRoomSelect(newRoom)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-dark-bg overflow-hidden">
      {/* Top Navigation Bar */}
      <nav className="bg-dark-sidebar border-b border-gray-800 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden btn-ghost p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">CT</span>
            </div>
            <span className="text-xl font-display font-bold text-white hidden sm:block">
              CodeTalks
            </span>
          </div>
        </div>

        {/* User menu */}
        <div className="flex items-center gap-4">
          {/* Current room indicator (mobile) */}
          {selectedRoom && (
            <div className="hidden sm:flex items-center gap-2 text-gray-400 text-sm">
              <span className="badge badge-primary">{selectedRoom.language}</span>
              <span>{selectedRoom.name}</span>
            </div>
          )}

          {/* User profile */}
          <div className="flex items-center gap-3">
            <div className="avatar w-8 h-8 text-sm">
              {userProfile?.avatar_url ? (
                <img src={userProfile.avatar_url} alt={userProfile.username} className="rounded-full" />
              ) : (
                <span>{userProfile?.username?.[0]?.toUpperCase() || 'U'}</span>
              )}
            </div>
            <span className="text-gray-300 hidden sm:block">{userProfile?.username}</span>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="btn-ghost text-danger hover:bg-danger/10"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Main Dashboard Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Rooms */}
        <Sidebar
          rooms={rooms}
          selectedRoom={selectedRoom}
          onRoomSelect={handleRoomSelect}
          onCreateRoom={() => setShowCreateRoom(true)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Center - Chat Area */}
        <ChatArea
          room={selectedRoom}
          user={user}
          userProfile={userProfile}
          isMember={selectedRoom ? joinedRoomIds.includes(selectedRoom.id) : false}
          memberCount={roomMembers.length}
          onJoinRoom={handleJoinRoom}
          onLeaveRoom={handleLeaveRoom}
          onToggleMembers={() => setMembersOpen(!membersOpen)}
        />

        {/* Right Panel - Members */}
        <MemberPanel
          room={selectedRoom}
          members={roomMembers}
          currentUser={user}
          isOpen={membersOpen}
          onClose={() => setMembersOpen(false)}
        />
      </div>

      {/* Create Room Modal */}
      {showCreateRoom && (
        <CreateRoomModal
          user={user}
          onClose={() => setShowCreateRoom(false)}
          onRoomCreated={handleRoomCreated}
        />
      )}
    </div>
  )
}