import { WIN_AUM } from '../mocks/gameState'

interface Props {
  totalAum: number
  currentDay: number
  nrdx30ChangePct: number
  onPlayAgain: () => void
}

export function WinModal({ totalAum, currentDay, nrdx30ChangePct, onPlayAgain }: Props) {
  const gained = totalAum - WIN_AUM
  const gainedStr = gained >= 0
    ? `+${(gained / 1_000_000).toFixed(2)}M`
    : `${(gained / 1_000_000).toFixed(2)}M`

  const aumStr = `${(totalAum / 1_000_000).toFixed(2)}M SEK`
  const aumGrowthPct = ((totalAum - 10_000_000) / 10_000_000) * 100
  const vsIndex = aumGrowthPct - nrdx30ChangePct

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(7, 13, 26, 0.92)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="flex flex-col rounded-xl border overflow-hidden"
        style={{
          width: '480px',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--green-700)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,179,97,0.12)',
        }}
      >
        {/* Header */}
        <div
          className="px-8 py-6 border-b flex flex-col items-center gap-1"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'rgba(0,179,97,0.06)' }}
        >
          <img src="/logowithname.webp" alt="Nordvik Capital" className="h-8 w-auto mb-2" />
          <span
            className="text-xl font-bold tracking-wider mono"
            style={{ color: 'var(--green-400)' }}
          >
            MISSION COMPLETE
          </span>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
            You hit the 20M target — investors are thrilled.
          </span>
        </div>

        {/* Stats */}
        <div className="px-8 py-6 flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <StatBox
              label="Final AUM"
              value={aumStr}
              sub={gainedStr + ' above target'}
              color="var(--green-400)"
            />
            <StatBox
              label="Fund Growth"
              value={`+${aumGrowthPct.toFixed(1)}%`}
              sub="from 10M starting AUM"
              color="var(--green-500)"
            />
            <StatBox
              label="vs NRDX30"
              value={`${vsIndex >= 0 ? '+' : ''}${vsIndex.toFixed(1)}%`}
              sub={vsIndex >= 0 ? 'beat the index' : 'trailed the index'}
              color={vsIndex >= 0 ? 'var(--green-500)' : 'var(--color-warning)'}
            />
          </div>

          <div
            className="rounded-lg p-4 border text-sm"
            style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            You grew Nordvik Capital from <strong style={{ color: 'var(--text-primary)' }}>10,000,000 SEK</strong> to{' '}
            <strong style={{ color: 'var(--green-400)' }}>{aumStr}</strong> in{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{currentDay} trading days</strong>.
            {vsIndex >= 0
              ? ` Your active strategy outperformed the passive NRDX30 index by ${vsIndex.toFixed(1)} percentage points.`
              : ` The NRDX30 index outperformed your active strategy by ${Math.abs(vsIndex).toFixed(1)} percentage points — a reminder that beating the index is hard.`}
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-8 py-5 border-t flex justify-center"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            onClick={onPlayAgain}
            className="px-8 py-2.5 rounded text-sm font-semibold transition-all"
            style={{
              backgroundColor: 'var(--green-500)',
              color: 'var(--text-inverse)',
              cursor: 'pointer',
            }}
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  )
}

function StatBox({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div
      className="rounded-lg p-3 border flex flex-col gap-0.5"
      style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}
    >
      <span className="text-[9px] font-semibold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      <span className="text-base font-bold mono" style={{ color }}>{value}</span>
      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{sub}</span>
    </div>
  )
}
