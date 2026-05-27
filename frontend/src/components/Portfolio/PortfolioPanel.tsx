import { useState } from 'react'
import type { ComputedFund, ComputedPosition } from '../../types/portfolio'
import { Tip } from '../ui/Tip'

interface Props {
  funds: ComputedFund[]
  positions: ComputedPosition[]
}

const COMPLIANCE_COLOR = {
  OK:      'var(--green-500)',
  WARNING: 'var(--color-warning)',
  BREACH:  'var(--color-negative)',
}

const COMPLIANCE_TIP = {
  OK:      'Mandate compliant. All investment limits are within bounds.',
  WARNING: 'Approaching a mandate limit. Within 2% of a constraint. Monitor closely.',
  BREACH:  'Mandate breached. A limit has been violated. Fines accrue every minute until resolved.',
}

const FUND_LABEL = { GROWTH: 'GROWTH', INCOME: 'INCOME', BALANCED: 'BALANCED' }

const FUND_TIP: Record<string, string> = {
  GROWTH:   'Growth Fund\nMax 25% single stock\nMax 40% single sector\nCannot hold FJRD or HAVN',
  INCOME:   'Income Fund — unlocks at 13M AUM\nMax 40% equities\nMin 20% in low-vol stocks (VKNG, FJRD, HAVN)\nMin 15% cash\nCannot hold ARKT',
  BALANCED: 'Balanced Fund — unlocks at 16M AUM\nMax 70% equities\nMax 20% single stock\nMax 25% single sector',
}

type Tab = 'POSITIONS' | 'FUNDS'

const POSITION_COL_TIP: Record<string, string> = {
  TICKER:    'Stock ticker symbol.',
  FUND:      'Fund this position belongs to.',
  QTY:       'Number of shares held.',
  'AVG COST':'Average purchase price per share. Your cost basis.',
  CURRENT:   'Current market price per share (mark-to-market).',
  VALUE:     'Mark-to-market value: quantity × current price.',
  '% NAV':   'Position value as a % of the fund\'s total NAV.\nGrowth Fund limit: max 25% per stock.\nBalanced Fund limit: max 20% per stock.\nYellow = approaching limit. Red = over limit.',
  'P&L':     'Unrealized profit or loss since purchase:\n(current price − avg cost) × quantity',
  'P&L %':   'P&L as a percentage of your cost basis.',
}

const FUND_COL_TIP: Record<string, string> = {
  FUND:       'Fund name.',
  NAV:        'Net Asset Value. Total fund value:\ncash + all equity positions at current prices.',
  'DAILY P&L':'Gain or loss today vs the fund\'s starting AUM.',
  '%':        'Daily P&L as a percentage of starting AUM.',
  CASH:       'Percentage of fund held as cash.\nSome mandates require a minimum cash buffer.',
  EQUITY:     'Percentage of fund invested in equity positions.',
  STATUS:     'Mandate compliance status:\nOK, WARNING (within 2% of a limit) or BREACH',
}

export function PortfolioPanel({ funds, positions }: Props) {
  const [tab, setTab] = useState<Tab>('POSITIONS')

  return (
    <div className="flex flex-col flex-shrink-0 border-t"
      style={{ height: '220px', backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>

      {/* Tab bar */}
      <div className="flex items-center gap-0 border-b flex-shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
        {(['POSITIONS', 'FUNDS'] as Tab[]).map((t) => (
          <Tip key={t} text={t === 'POSITIONS'
            ? 'All individual stock positions across all three funds.'
            : 'Fund-level overview: NAV, P&L, cash allocation, and mandate compliance per fund.'}>
            <button
              onClick={() => setTab(t)}
              className="px-4 py-2 text-[10px] font-semibold tracking-wider transition-colors"
              style={{
                color: tab === t ? 'var(--green-500)' : 'var(--text-muted)',
                borderBottom: tab === t ? '2px solid var(--green-500)' : '2px solid transparent',
                background: 'none',
                cursor: 'pointer',
              }}>
              {t}
            </button>
          </Tip>
        ))}

        {/* Fund summary pills */}
        <div className="flex items-center gap-2 ml-auto px-3">
          {funds.map((f) => (
            <Tip key={f.id} text={`${FUND_TIP[f.id]}\n\nCompliance: ${COMPLIANCE_TIP[f.compliance]}`}>
              <div className="flex items-center gap-1 cursor-default">
                <span className="text-[9px] mono font-semibold" style={{ color: 'var(--text-muted)' }}>{FUND_LABEL[f.id]}</span>
                <span className="text-[9px] mono" style={{ color: f.pnl >= 0 ? 'var(--color-positive)' : 'var(--color-negative)' }}>
                  {f.pnl >= 0 ? '+' : ''}{(f.pnl / 1000).toFixed(0)}k
                </span>
              </div>
            </Tip>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'POSITIONS' ? (
          <PositionsTable positions={positions} funds={funds} />
        ) : (
          <FundsTable funds={funds} />
        )}
      </div>
    </div>
  )
}

const STOCK_LIMIT: Record<string, number> = { GROWTH: 0.25, BALANCED: 0.20 }

function PositionsTable({ positions, funds }: { positions: ComputedPosition[]; funds: ComputedFund[] }) {
  const headers = ['TICKER', 'FUND', 'QTY', 'AVG COST', 'CURRENT', 'VALUE', '% NAV', 'P&L', 'P&L %']
  const navByFund = Object.fromEntries(funds.map(f => [f.id, f.nav]))
  return (
    <table className="w-full text-[11px]" style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-muted)' }}>
          {headers.map((h) => (
            <th key={h} className="px-3 py-1.5 text-left font-semibold text-[9px] tracking-wider">
              <Tip text={POSITION_COL_TIP[h] ?? h}>
                <span className="cursor-default">{h}</span>
              </Tip>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {positions.map((pos, i) => (
          <PositionRow key={`${pos.fundId}-${pos.ticker}`} pos={pos} dim={i % 2 === 0} fundNav={navByFund[pos.fundId] ?? 0} />
        ))}
      </tbody>
    </table>
  )
}

function PositionRow({ pos, dim, fundNav }: { pos: ComputedPosition; dim: boolean; fundNav: number }) {
  const isUp = pos.pnl >= 0
  const navPct = fundNav > 0 ? (pos.currentValue / fundNav) * 100 : 0
  const limit = STOCK_LIMIT[pos.fundId]
  const navPctColor = limit
    ? navPct / 100 > limit ? 'var(--color-negative)'
    : navPct / 100 > limit - 0.02 ? 'var(--color-warning)'
    : 'var(--text-secondary)'
    : 'var(--text-secondary)'

  return (
    <tr style={{ backgroundColor: dim ? 'var(--bg-surface)' : 'var(--bg-surface-2)' }}
      className="hover:brightness-110 transition-all">
      <td className="px-3 py-1.5 font-bold mono" style={{ color: 'var(--text-primary)' }}>{pos.ticker}</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--sky-400)' }}>{pos.fundId.slice(0, 4)}</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-secondary)' }}>{pos.quantity.toLocaleString()}</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-muted)' }}>{pos.avgCost.toFixed(2)}</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-primary)' }}>{pos.currentPrice.toFixed(2)}</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-secondary)' }}>{(pos.currentValue / 1000).toFixed(0)}k</td>
      <td className="px-3 py-1.5 mono font-semibold" style={{ color: navPctColor }}>
        {navPct.toFixed(1)}%
      </td>
      <td className="px-3 py-1.5 mono font-semibold" style={{ color: isUp ? 'var(--color-positive)' : 'var(--color-negative)' }}>
        {isUp ? '+' : ''}{(pos.pnl / 1000).toFixed(1)}k
      </td>
      <td className="px-3 py-1.5 mono" style={{ color: isUp ? 'var(--color-positive)' : 'var(--color-negative)' }}>
        {isUp ? '+' : ''}{pos.pnlPct.toFixed(2)}%
      </td>
    </tr>
  )
}

function FundsTable({ funds }: { funds: ComputedFund[] }) {
  const headers = ['FUND', 'NAV', 'DAILY P&L', '%', 'CASH', 'EQUITY', 'STATUS']
  return (
    <table className="w-full text-[11px]" style={{ borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-muted)' }}>
          {headers.map((h) => (
            <th key={h} className="px-3 py-1.5 text-left font-semibold text-[9px] tracking-wider">
              <Tip text={FUND_COL_TIP[h] ?? h}>
                <span className="cursor-default">{h}</span>
              </Tip>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {funds.map((fund, i) => (
          <FundRow key={fund.id} fund={fund} dim={i % 2 === 0} />
        ))}
      </tbody>
    </table>
  )
}

function FundRow({ fund, dim }: { fund: ComputedFund; dim: boolean }) {
  const isUp = fund.pnl >= 0
  return (
    <tr style={{ backgroundColor: dim ? 'var(--bg-surface)' : 'var(--bg-surface-2)' }}>
      <td className="px-3 py-1.5 font-bold mono" style={{ color: 'var(--text-primary)' }}>
        <Tip text={FUND_TIP[fund.id] ?? fund.name}>
          <span className="cursor-default">{fund.name}</span>
        </Tip>
      </td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-primary)' }}>{(fund.nav / 1_000_000).toFixed(3)}M</td>
      <td className="px-3 py-1.5 mono font-semibold" style={{ color: isUp ? 'var(--color-positive)' : 'var(--color-negative)' }}>
        {isUp ? '+' : ''}{(fund.pnl / 1000).toFixed(1)}k
      </td>
      <td className="px-3 py-1.5 mono" style={{ color: isUp ? 'var(--color-positive)' : 'var(--color-negative)' }}>
        {isUp ? '+' : ''}{fund.pnlPct.toFixed(2)}%
      </td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-secondary)' }}>{fund.cashPct.toFixed(1)}%</td>
      <td className="px-3 py-1.5 mono" style={{ color: 'var(--text-secondary)' }}>{fund.equityPct.toFixed(1)}%</td>
      <td className="px-3 py-1.5">
        <Tip text={COMPLIANCE_TIP[fund.compliance]}>
          <span className="text-[9px] font-bold mono px-1.5 py-0.5 rounded cursor-default"
            style={{
              color: COMPLIANCE_COLOR[fund.compliance],
              backgroundColor: fund.compliance === 'OK'
                ? 'var(--color-positive-dim)'
                : fund.compliance === 'WARNING'
                ? 'var(--color-warning-dim)'
                : 'var(--color-negative-dim)',
            }}>
            {fund.compliance}
          </span>
        </Tip>
      </td>
    </tr>
  )
}
