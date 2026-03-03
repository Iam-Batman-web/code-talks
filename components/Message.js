'use client'

import { useState } from 'react' // Removed unused useEffect
import { format } from 'date-fns'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { motion } from 'framer-motion'

export default function Message({ message, currentUserId, isHost, onDelete }) {
    const isOwnMessage = message.user_id === currentUserId
    const [isHovered, setIsHovered] = useState(false)

    const formattedTime = message.created_at
        ? format(new Date(message.created_at), 'h:mm a')
        : ''

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group flex gap-4 ${isOwnMessage ? 'flex-row-reverse' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Avatar */}
            <div className="flex-shrink-0">
                {message.profiles?.avatar_url ? (
                    <img
                        src={message.profiles.avatar_url}
                        alt={message.profiles.username}
                        className="w-10 h-10 rounded-full object-cover border border-gray-700"
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/30">
                        {(message.profiles?.username?.[0] || '?').toUpperCase()}
                    </div>
                )}
            </div>

            {/* Message Content */}
            <div className={`flex flex-col max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-300">
                        {message.profiles?.username || 'Unknown User'}
                    </span>
                    <span className="text-xs text-gray-500">{formattedTime}</span>
                </div>

                <div className={`relative rounded-lg overflow-hidden ${message.is_code
                        ? 'w-full bg-[#1e1e1e] border border-gray-700'
                        : isOwnMessage
                            ? 'bg-primary text-white'
                            : 'bg-gray-800 text-gray-100'
                    }`}>
                    {message.is_code ? (
                        <div className="text-sm">
                            <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-gray-700">
                                <span className="text-xs text-gray-400 font-mono">
                                    {message.code_language || 'plaintext'}
                                </span>
                                <button
                                    onClick={() => navigator.clipboard.writeText(message.content)}
                                    className="text-xs text-gray-400 hover:text-white transition-colors"
                                >
                                    Copy
                                </button>
                            </div>
                            <SyntaxHighlighter
                                language={message.code_language || 'text'}
                                style={vscDarkPlus}
                                customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
                                wrapLines={true}
                                wrapLongLines={true}
                            >
                                {message.content}
                            </SyntaxHighlighter>
                        </div>
                    ) : (
                        <div className="px-4 py-2">
                            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                        </div>
                    )}

                    {/* Delete Button */}
                    {(isOwnMessage || isHost) && (
                        <button
                            onClick={() => onDelete(message.id)}
                            className={`absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform hover:scale-110 ${!isHovered ? 'pointer-events-none' : ''
                                }`}
                            title="Delete message"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
