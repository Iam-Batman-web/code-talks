// components/MembersPanel.js
// Right panel component - displays room members with online status
// Shows user profiles and allows interaction

'use client'

/**
 * MembersPanel Component
 * Displays list of room members with online status
 * 
 * @param {Object} props - Component props
 * @param {Object} props.room - Current room object
 * @param {Array} props.members - List of room members
 * @param {Object} props.currentUser - Current user object
 * @param {boolean} props.isOpen - Whether panel is open (mobile)
 * @param {Function} props.onClose - Callback to close panel (mobile)
 */
export default function MembersPanel({ room, members, currentUser, isOpen, onClose }) {
  
  /**
   * Get user initials for avatar
   */
  const getUserInitials = (username) => {
    if (!username) return 'U'
    return username.charAt(0).toUpperCase()
  }

  /**
   * Separate online and offline members
   */
  const onlineMembers = members.filter(m => m.is_online)
  const offlineMembers = members.filter(m => !m.is_online)

  // Don't render if no room is selected
  if (!room) {
    return null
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

      {/* Members Panel */}
      <div className={`
        fixed lg:relative inset-y-0 right-0 z-30
        w-80 bg-dark-sidebar border-l border-gray-800
        flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        {/* Panel Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Members</h2>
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
          
          {/* Member count */}
          <p className="text-sm text-gray-500 mt-1">
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </p>
        </div>

        {/* Members List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Online Members */}
          {onlineMembers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
                  Online
                </h3>
                <span className="text-xs text-gray-600">
                  ({onlineMembers.length})
                </span>
              </div>
              <div className="space-y-2">
                {onlineMembers.map(member => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    isOnline={true}
                    isCurrentUser={member.user_id === currentUser?.id}
                    isHost={member.user_id === room.host_id}
                    getUserInitials={getUserInitials}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Offline Members */}
          {offlineMembers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
                  Offline
                </h3>
                <span className="text-xs text-gray-600">
                  ({offlineMembers.length})
                </span>
              </div>
              <div className="space-y-2">
                {offlineMembers.map(member => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    isOnline={false}
                    isCurrentUser={member.user_id === currentUser?.id}
                    isHost={member.user_id === room.host_id}
                    getUserInitials={getUserInitials}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {members.length === 0 && (
            <div className="text-center py-12 px-4">
              <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <p className="text-gray-500 text-sm">No members yet</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

/**
 * MemberCard Component
 * Displays individual member information
 */
function MemberCard({ member, isOnline, isCurrentUser, isHost, getUserInitials }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-hover transition-colors">
      {/* Avatar with online status */}
      <div className="relative flex-shrink-0">
        {member.profiles?.avatar_url ? (
          <img
            src={member.profiles.avatar_url}
            alt={member.profiles.username}
            className="w-10 h-10 rounded-full"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold">
            {getUserInitials(member.profiles?.username)}
          </div>
        )}
        {/* Online status indicator */}
        <div className={`
          absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-dark-sidebar
          ${isOnline ? 'online-dot' : 'offline-dot'}
        `}></div>
      </div>

      {/* Member info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-white truncate">
            {member.profiles?.username || 'Unknown User'}
          </p>
          {isCurrentUser && (
            <span className="text-xs text-gray-500">(You)</span>
          )}
        </div>
        
        {/* Badges */}
        <div className="flex items-center gap-1 mt-0.5">
          {isHost && (
            <span className="badge badge-warning text-xs px-1.5 py-0">
              Host
            </span>
          )}
          {member.profiles?.bio && (
            <p className="text-xs text-gray-600 truncate">
              {member.profiles.bio}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}