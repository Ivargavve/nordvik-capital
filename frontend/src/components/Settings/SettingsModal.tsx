import { useState } from 'react'

interface Props {
  onClose: () => void
  onReset: () => Promise<void>
}

export function SettingsModal({ onClose, onReset }: Props) {
  const [resetting, setResetting] = useState(false)

  const handleReset = async () => {
    setResetting(true)
    try {
      await onReset()
      onClose()
    } finally {
      setResetting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(7, 13, 26, 0.85)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="flex flex-col rounded-xl border overflow-hidden"
        style={{
          width: '400px',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Settings</span>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded text-xs transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-4">
          <div
            className="rounded-lg p-4 border"
            style={{
              backgroundColor: 'rgba(239,68,68,0.06)',
              borderColor: 'rgba(239,68,68,0.2)',
            }}
          >
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-negative)' }}>
              Reset Game
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Wipes all progress: trades, positions, scores, and price history.
              All stocks return to their starting prices. The tutorial will start over from Day 1.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded text-xs font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface-2)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleReset}
              disabled={resetting}
              className="flex-1 px-4 py-2.5 rounded text-xs font-semibold transition-opacity"
              style={{
                backgroundColor: 'var(--color-negative)',
                color: '#fff',
                opacity: resetting ? 0.6 : 1,
                cursor: resetting ? 'not-allowed' : 'pointer',
              }}
            >
              {resetting ? 'Resetting…' : 'Reset Everything'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
