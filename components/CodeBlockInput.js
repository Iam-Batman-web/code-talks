'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

const LANGUAGES = [
  'javascript',
  'python',
  'java',
  'c++',
  'c#',
  'go',
  'rust',
  'typescript',
  'html',
  'css',
  'sql',
  'php',
  'ruby',
  'swift',
  'kotlin',
  'scala',
  'shell',
  'plaintext'
]

export default function CodeBlockInput({ onSend, onCancel, defaultLanguage = 'javascript' }) {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState(defaultLanguage)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (code.trim()) {
      onSend(code, language)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="w-full bg-dark-sidebar border border-gray-700 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700">
        <span className="text-sm font-medium text-gray-400">Insert Code Block</span>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-gray-800 text-sm text-gray-300 border border-gray-700 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {LANGUAGES.map(lang => (
            <option key={lang} value={lang}>
              {lang.charAt(0).toUpperCase() + lang.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="p-4">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={`Paste your ${language} code here...`}
          className="w-full h-48 bg-dark-bg text-gray-300 font-mono text-sm p-4 rounded border border-gray-700 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          spellCheck={false}
        />
      </div>

      <div className="flex items-center justify-end gap-3 px-4 py-3 bg-gray-900 border-t border-gray-700">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={!code.trim()}
          className="px-4 py-2 text-sm font-medium bg-primary hover:bg-primary-hover text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send Code
        </button>
      </div>
    </motion.div>
  )
}
