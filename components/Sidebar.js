// components/Sidebar.js
// Left sidebar component - displays and filters available chat rooms
// Users can search, browse, and select rooms to join

'use client'

import { useState } from 'react'

/**
 * Sidebar Component
 * Displays list of available rooms with search and filtering
 * 
 * @param {Object} props - Component props
 * @param {Array} props.rooms - List of available rooms
 * @param {Object} props.selectedRoom - Currently selected room
 * @param {Function} props.onRoomSelect - Callback when room is selected
 * @param {Function} props.onCreateRoom - Callback to open create room modal
 * @param {boolean} props.isOpen - Whether sidebar is open (mobile)
 * @param {Function} props.onClose - Callback to close sidebar (mobile)
 */
export default function Sidebar({ 
  rooms, 
  selectedRoom, 
  onRoomSelect, 
  onCreateRoom,
  isOpen,
  onClose 
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterLanguage, setFilterLanguage] = useState('all')

  // Get unique programming languages from rooms
  const languages = ['all', ...new Set(rooms.map(r => r.language))]

  /**
   * Filter rooms based on search and language filter
   */
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         room.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLanguage = filterLanguage === 'all' || room.language === filterLanguage
    return matchesSearch && matchesLanguage
  })

  /**
   * Handle room selection
   */
  const handleRoomClick = (room) => {
    onRoomSelect(room)
    // Close sidebar on mobile after selection
    if (window.innerWidth < 1024) {
      onClose()
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-30
        w-80 bg-dark-sidebar border-r border-gray-800
        flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Rooms</h2>
            {/* Close button (mobile) */}
            <button
              onClick={onClose}
              className="lg:hidden btn-ghost p-1"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative mb-3">
            <svg 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search rooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-bg border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Language filter */}
          <select
            value={filterLanguage}
            onChange={(e) => setFilterLanguage(e.target.value)}
            className="w-full bg-dark-bg border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>
                {lang === 'all' ? 'All Languages' : lang}
              </option>
            ))}
          </select>
        </div>

        {/* Rooms List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredRooms.length === 0 ? (
            // Empty state
            <div className="text-center py-12 px-4">
              <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-500 mb-2">No rooms found</p>
              <p className="text-sm text-gray-600">Try a different search or create a new room</p>
            </div>
          ) : (
            filteredRooms.map(room => (
              <div
                key={room.id}
                onClick={() => handleRoomClick(room)}
                className={`
                  p-3 rounded-lg cursor-pointer transition-all duration-200
                  ${selectedRoom?.id === room.id 
                    ? 'bg-primary/10 border-l-4 border-primary' 
                    : 'hover:bg-dark-hover'
                  }
                `}
              >
                {/* Room header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium truncate ${
                      selectedRoom?.id === room.id ? 'text-primary' : 'text-white'
                    }`}>
                      {room.name}
                    </h3>
                  </div>
                  {/* Private room indicator */}
                  {room.is_private && (
                    <svg className="w-4 h-4 text-gray-500 flex-shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>

                {/* Room info */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <span className="badge badge-primary text-xs px-2 py-0.5">
                    {room.language}
                  </span>
                  {room.is_private && (
                    <span className="badge badge-warning text-xs px-2 py-0.5">
                      Private
                    </span>
                  )}
                  <span>•</span>
                  <span>{room.member_count || 0} members</span>
                </div>

                {/* Room description */}
                {room.description && (
                  <p className="text-xs text-gray-600 truncate-2">
                    {room.description}
                  </p>
                )}

                {/* Host info */}
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-600">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <span>Host: {room.profiles?.username || 'Unknown'}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Create Room Button */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={onCreateRoom}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Room</span>
          </button>
        </div>
      </div>
    </>
  )
}