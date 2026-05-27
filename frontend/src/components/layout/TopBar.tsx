import { Settings } from 'lucide-react'
import type { Stock } from '../../types/market'
import type { MarketPhase } from '../../hooks/useSimulatedClock'
import { STARTING_AUM, PLAYER_NAME } from '../../mocks/gameState'
import { Tip } from '../ui/Tip'

interface Props {
  stocks: Stock[]
  latestPrices: Record<string, number>
  totalAum: number
  timeStr: string
  phase: MarketPhase
  currentDay: number
  totalDays: number
  scoreTotal: number
  scoreLabel: string
  onSettingsClick: () => void
}

const PHASE_DOT_COLOR: Record<MarketPhase, string> = {
  PRE_MARKET:    'var(--text-muted)',
  OPEN:          'var(--green-500)',
  CLOSING_SOON:  'var(--color-warning)',
  CLOSED:        'var(--color-negative)',
  RECONCILIATION:'var(--sky-400)',
}

const PHASE_BADGE: Partial<Record<MarketPhase, string>> = {
  PRE_MARKET:    'PRE',
  CLOSING_SOON:  'CLOSING',
  CLOSED:        'CLOSED',
  RECONCILIATION:'RECON',
}

const PHASE_TIP: Record<MarketPhase, string> = {
  PRE_MARKET:    'Pre-market. Exchange opens at 08:00.',
  OPEN:          'Market open. Active trading session: 08:00 to 17:00.',
  CLOSING_SOON:  'Closing soon. Market closes at 17:00.\nLast chance to submit orders.',
  CLOSED:        'Market closed. Orders will queue for next session.',
  RECONCILIATION:'Reconciliation phase (17:00 to 17:30).\nBack-office processing. Resolve any trade breaks\nbefore the day is scored.',
}

const SCORE_COLOR: Record<string, string> = {
  EXCELLENT: 'var(--green-400)',
  GOOD:      'var(--green-500)',
  AVERAGE:   'var(--color-warning)',
  POOR:      'var(--color-negative)',
  CRITICAL:  'var(--color-negative)',
}

function Divider() {
  return <div className="w-px h-5 mx-3" style={{ backgroundColor: 'var(--border-subtle)' }} />
}

export function TopBar({ stocks, latestPrices, totalAum, timeStr, phase, currentDay, totalDays, scoreTotal, scoreLabel, onSettingsClick }: Props) {
  const nrdx30Change = (() => {
    if (stocks.length === 0) return 0
    const totalStarting = stocks.reduce((sum, s) => sum + s.startingPrice, 0)
    const totalCurrent  = stocks.reduce((sum, s) => sum + (latestPrices[s.ticker] ?? s.currentPrice), 0)
    return ((totalCurrent - totalStarting) / totalStarting) * 100
  })()

  const aumPnl = totalAum - STARTING_AUM
  const aumPnlPct = (aumPnl / STARTING_AUM) * 100
  const aumColor = aumPnl >= 0 ? 'var(--color-positive)' : 'var(--color-negative)'
  const aumPnlStr = `${aumPnl >= 0 ? '+' : ''}${(aumPnl / 1_000_000).toFixed(2)}M (${aumPnlPct >= 0 ? '+' : ''}${aumPnlPct.toFixed(2)}%)`
  const aumDisplay = totalAum >= 1_000_000
    ? `${(totalAum / 1_000_000).toFixed(2)}M SEK`
    : `${totalAum.toLocaleString()} SEK`

  const nrdxColor = nrdx30Change >= 0 ? 'var(--color-positive)' : 'var(--color-negative)'
  const phaseBadge = PHASE_BADGE[phase]
  const dotColor = PHASE_DOT_COLOR[phase]

  return (
    <header
      className="flex items-center px-4 flex-shrink-0 border-b"
      style={{ height: '52px', backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      {/* Logo */}
      <Tip text={`You are CIO of ${PLAYER_NAME}.\nYour trades appear in the blotter as "${PLAYER_NAME}".`}>
        <img src="/logowithname.webp" alt="Nordvik Capital" className="h-8 w-auto mr-4 cursor-default" />
      </Tip>

      <Divider />

      {/* AUM */}
      <Tip text={'Assets Under Management\nCombined mark-to-market value of all three funds\n(cash + equity at current prices).\n\nP&L shows change from the simulation\nstarting value of 47.00M SEK.'}>
        <div className="flex flex-col items-start cursor-default">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Total AUM</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs font-semibold mono leading-tight" style={{ color: 'var(--text-primary)' }}>{aumDisplay}</span>
            <span className="text-[10px] mono font-medium" style={{ color: aumColor }}>{aumPnlStr}</span>
          </div>
        </div>
      </Tip>

      <Divider />

      {/* Day */}
      <Tip text={'Simulation day. You have 30 trading days to grow AUM\nand beat the NRDX30 benchmark index.\n\n1 trading day = 8 real minutes (08:00 to 17:00 sim time).'}>
        <div className="flex flex-col items-start cursor-default">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Day</span>
          <span className="text-xs font-semibold mono leading-tight" style={{ color: 'var(--text-primary)' }}>
            {currentDay === 0 ? `0 / ${totalDays}` : `${currentDay} / ${totalDays}`}
          </span>
        </div>
      </Tip>

      <Divider />

      {/* Market time + phase */}
      <Tip text={PHASE_TIP[phase] + '\n\n1 real second = 1 simulated minute.\nMarket session: 08:00 to 17:00 sim time.'}>
        <div className="flex flex-col items-start cursor-default">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Market Time</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold mono leading-tight" style={{ color: 'var(--text-primary)' }}>{timeStr}</span>
            {phaseBadge && (
              <span className="text-[9px] font-bold mono tracking-wider px-1.5 py-0.5 rounded"
                style={{ backgroundColor: 'var(--bg-surface-2)', color: dotColor }}>
                {phaseBadge}
              </span>
            )}
          </div>
        </div>
      </Tip>

      <Divider />

      {/* NRDX30 */}
      <Tip text={'Nordic 30 Index, equal-weighted average of all 8 stocks.\n\nThis is your benchmark. Your daily performance score is\nbased on how much you beat or trail this index.\n\nChange shown from simulation start prices.'}>
        <div className="flex flex-col items-start cursor-default">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>NRDX30</span>
          <span className="text-xs font-semibold mono leading-tight" style={{ color: nrdxColor }}>
            {nrdx30Change >= 0 ? '+' : ''}{nrdx30Change.toFixed(2)}%
          </span>
        </div>
      </Tip>

      <Divider />

      {/* Score */}
      <Tip text={'Composite daily score (cumulative over 30 days):\n\nPerformance vs NRDX30     40%\nMandate compliance         25%\nTrade efficiency           20%\nReconciliation             15%\n\nEXCELLENT over 150\nGOOD 100 to 150\nAVERAGE 50 to 100\nPOOR 0 to 50\nCRITICAL below 0'}>
        <div className="flex flex-col items-start cursor-default">
          <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Today's Score</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold mono leading-tight" style={{ color: SCORE_COLOR[scoreLabel] ?? 'var(--text-primary)' }}>
              {scoreTotal} pts
            </span>
            <span className="text-[9px] font-bold mono tracking-wider px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: 'var(--bg-surface-2)',
                color: SCORE_COLOR[scoreLabel] ?? 'var(--text-primary)',
                border: `1px solid ${(SCORE_COLOR[scoreLabel] ?? 'var(--text-primary)')}33`,
              }}>
              {scoreLabel}
            </span>
          </div>
        </div>
      </Tip>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Player identity */}
      <Tip text={`You are playing as CIO of ${PLAYER_NAME}.\nYour trades appear in the blotter as "${PLAYER_NAME}".`}>
        <div className="flex items-center gap-2 cursor-default">
          <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>CIO</span>
          <span className="text-sm font-semibold mono" style={{ color: 'var(--text-primary)' }}>{PLAYER_NAME}</span>
        </div>
      </Tip>

      <Divider />

      {/* Settings */}
      <button
        onClick={onSettingsClick}
        className="p-1.5 rounded transition-colors hover:bg-white/5"
        style={{ color: 'var(--text-muted)' }}
        title="Settings"
      >
        <Settings size={15} />
      </button>
    </header>
  )
}
