import { useState } from 'react'

interface Props {
  onStart: () => void
  loading: boolean
}

const FUNDS = [
  {
    name: 'Growth Fund',
    aum: '10,000,000 SEK — unlocked from day 1',
    color: 'var(--green-500)',
    rules: ['Min 70% equities', 'Max 15% per stock', 'Max 30% per sector', 'Cannot hold FJRD or HAVN'],
  },
  {
    name: 'Income Fund',
    aum: '+2,000,000 SEK injection — unlocks at 13M AUM',
    color: 'var(--sky-400)',
    rules: ['Max 40% equities', 'Min 20% low-volatility stocks', 'Min 15% cash at all times', 'Cannot hold ARKT'],
  },
  {
    name: 'Balanced Fund',
    aum: '+2,000,000 SEK injection — unlocks at 16M AUM',
    color: 'var(--color-warning)',
    rules: ['40-70% equities', 'Max 20% per stock', 'Max 25% per sector', 'Min 10% cash'],
  },
]

const SCORING = [
  { label: 'Performance vs NRDX30', weight: '40%', desc: '±3 pts per 0.1% you beat or trail the index' },
  { label: 'Mandate compliance', weight: '25%', desc: '+50 for a clean close, −100 for a breach at close' },
  { label: 'Trade efficiency', weight: '20%', desc: '+15 per internal cross, −2 per external market order' },
  { label: 'Reconciliation', weight: '15%', desc: '+40 if all breaks resolved, −25 per unresolved break' },
]

export function TutorialModal({ onStart, loading }: Props) {
  const [page, setPage] = useState<'intro' | 'funds' | 'scoring'>('intro')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(7, 13, 26, 0.92)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="flex flex-col rounded-xl border overflow-hidden"
        style={{
          width: '680px',
          maxHeight: '88vh',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,179,97,0.08)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-4 px-8 py-6 border-b flex-shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <img src="/logowithname.webp" alt="Nordvik Capital" className="h-9 w-auto" />
          <div className="flex-1" />
          <div className="flex gap-1">
            {(['intro', 'funds', 'scoring'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-2 h-2 rounded-full transition-all"
                style={{ backgroundColor: page === p ? 'var(--green-500)' : 'var(--border-default)' }}
              />
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-6">

          {page === 'intro' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Welcome, CIO.
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  You are Chief Investment Officer of <span style={{ color: 'var(--green-500)' }}>Nordvik Capital</span>.
                  A group of investors has entrusted you with <strong style={{ color: 'var(--text-primary)' }}>10,000,000 SEK</strong>.
                  Grow it to <strong style={{ color: 'var(--green-400)' }}>20,000,000 SEK</strong> — and you win.
                </p>
              </div>

              <div
                className="rounded-lg p-4 border"
                style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Your mission</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Grow your AUM from <strong style={{ color: 'var(--text-primary)' }}>10M</strong> to{' '}
                  <strong style={{ color: 'var(--green-400)' }}>20M SEK</strong> — and beat the{' '}
                  <strong style={{ color: 'var(--sky-400)' }}>NRDX30</strong> benchmark along the way.
                  You start with 2 stocks and 1 fund. More instruments and capital unlock as your AUM grows.
                  You have up to <strong style={{ color: 'var(--text-primary)' }}>30 trading days</strong> — but hit 20M early and you win immediately.
                </p>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}>
                  <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>Start</p>
                  <p className="text-sm font-semibold mono" style={{ color: 'var(--text-primary)' }}>10M SEK</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>all cash</p>
                </div>
                <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}>
                  <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>Win at</p>
                  <p className="text-sm font-semibold mono" style={{ color: 'var(--green-400)' }}>20M SEK</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>double your AUM</p>
                </div>
                <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}>
                  <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>Max</p>
                  <p className="text-sm font-semibold mono" style={{ color: 'var(--text-primary)' }}>30 days</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>8 min per day</p>
                </div>
                <div className="rounded-lg p-3 border" style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}>
                  <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>Benchmark</p>
                  <p className="text-sm font-semibold mono" style={{ color: 'var(--sky-400)' }}>NRDX30</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>beat it too</p>
                </div>
              </div>

              <div className="rounded-lg p-4 border" style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--text-muted)' }}>Trade types</p>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-semibold w-32 flex-shrink-0 mono text-xs" style={{ color: 'var(--text-primary)' }}>Market Order</span>
                    <span style={{ color: 'var(--text-secondary)' }}>Instant fill. 0.15% commission on notional.</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-semibold w-32 flex-shrink-0 mono text-xs" style={{ color: 'var(--text-primary)' }}>Limit Order</span>
                    <span style={{ color: 'var(--text-secondary)' }}>Fills when price hits your target. No commission. Expires EOD.</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <span className="font-semibold w-32 flex-shrink-0 mono text-xs" style={{ color: 'var(--green-500)' }}>Internal Cross</span>
                    <span style={{ color: 'var(--text-secondary)' }}>Move stock between your own funds. Zero commission. +15 pts efficiency bonus.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {page === 'funds' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Your Funds</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  You start with the Growth Fund. As your AUM grows, investors inject fresh capital and unlock new funds — each with its own legal mandate. Breaching a mandate triggers fines and damages your score.
                </p>
              </div>
              {FUNDS.map((fund) => (
                <div
                  key={fund.name}
                  className="rounded-lg p-4 border"
                  style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold" style={{ color: fund.color }}>{fund.name}</span>
                    <span className="text-xs mono font-semibold" style={{ color: 'var(--text-muted)' }}>{fund.aum}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {fund.rules.map((rule) => (
                      <div key={rule} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: fund.color }} />
                        {rule}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div
                className="rounded-lg p-3 border text-xs"
                style={{ backgroundColor: 'var(--color-warning-dim)', borderColor: 'var(--color-warning)', color: 'var(--color-warning)' }}
              >
                Within 2% of a limit → yellow warning. Limit breached → red breach + fine per minute.
                Three consecutive breach days permanently tighten that mandate.
              </div>
            </div>
          )}

          {page === 'scoring' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>How You're Scored</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Points accumulate daily. Your final score after 30 days determines your rating.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {SCORING.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-lg p-4 border flex items-start gap-4"
                    style={{ backgroundColor: 'var(--bg-surface-2)', borderColor: 'var(--border-subtle)' }}
                  >
                    <span
                      className="text-sm font-bold mono flex-shrink-0 w-10 text-right"
                      style={{ color: 'var(--green-500)' }}
                    >{s.weight}</span>
                    <div>
                      <p className="text-sm font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>{s.label}</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: 'EXCELLENT', min: '150+',   color: 'var(--green-400)' },
                  { label: 'GOOD',      min: '100-150', color: 'var(--green-500)' },
                  { label: 'AVERAGE',   min: '50-100',  color: 'var(--color-warning)' },
                  { label: 'POOR',      min: '0-50',    color: 'var(--color-negative)' },
                  { label: 'CRITICAL',  min: 'below 0', color: 'var(--color-negative)' },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="rounded p-2 border text-center"
                    style={{ borderColor: r.color + '44', backgroundColor: r.color + '11' }}
                  >
                    <p className="text-[9px] font-bold tracking-wider mono" style={{ color: r.color }}>{r.label}</p>
                    <p className="text-[10px] mono mt-0.5" style={{ color: 'var(--text-muted)' }}>{r.min}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-8 py-5 border-t flex-shrink-0"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <div className="flex gap-2">
            {page !== 'intro' && (
              <button
                onClick={() => setPage(page === 'scoring' ? 'funds' : 'intro')}
                className="px-4 py-2 rounded text-xs font-semibold transition-colors"
                style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface-2)' }}
              >
                Back
              </button>
            )}
          </div>

          {page !== 'scoring' ? (
            <button
              onClick={() => setPage(page === 'intro' ? 'funds' : 'scoring')}
              className="px-5 py-2 rounded text-xs font-semibold transition-colors"
              style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-surface-3)', border: '1px solid var(--border-default)' }}
            >
              Next →
            </button>
          ) : (
            <button
              onClick={onStart}
              disabled={loading}
              className="px-6 py-2.5 rounded text-sm font-semibold transition-all"
              style={{
                backgroundColor: loading ? 'var(--green-700)' : 'var(--green-500)',
                color: 'var(--text-inverse)',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Starting...' : 'Start Trading: Day 1'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
