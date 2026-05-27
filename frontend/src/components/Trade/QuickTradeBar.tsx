import type { ComputedFund } from '../../types/portfolio'
import type { FundType } from '../../types/portfolio'
import { Tip } from '../ui/Tip'

interface Props {
  funds: ComputedFund[]
  activeFund: FundType
  qty: number
  onFundChange: (f: FundType) => void
  onQtyChange: (q: number) => void
}

const FUND_IDS: FundType[] = ['GROWTH', 'INCOME', 'BALANCED']

const FUND_SHORT: Record<FundType, string> = {
  GROWTH: 'Growth',
  INCOME: 'Income',
  BALANCED: 'Balanced',
}

function Divider() {
  return <div className="w-px h-4 flex-shrink-0 mx-1" style={{ backgroundColor: 'var(--border-subtle)' }} />
}

export function QuickTradeBar({ funds, activeFund, qty, onFundChange, onQtyChange }: Props) {
  return (
    <div
      className="flex items-center px-4 flex-shrink-0 border-b gap-2"
      style={{ height: '34px', backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      <Tip text={'Quick Order settings.\nBUY/SELL buttons on each stock card fire immediately using these settings (market order).\n\nFor limit orders, different quantity per stock, or choosing a different fund per trade — use the full order panel (≡ button on the card).'}>
        <span className="text-[9px] font-semibold tracking-widest uppercase flex-shrink-0 cursor-default" style={{ color: 'var(--text-muted)' }}>
          QUICK ORDER
        </span>
      </Tip>

      <Divider />

      {/* Fund pills */}
      <div className="flex gap-1">
        {FUND_IDS.map((id) => {
          const fund = funds.find(f => f.id === id)
          const active = activeFund === id
          const cashStr = fund
            ? `${fund.name}\nAvailable cash: ${fund.cash.toLocaleString('en', { maximumFractionDigits: 0 })} SEK`
            : id
          return (
            <Tip key={id} text={cashStr}>
              <button
                onClick={() => onFundChange(id)}
                className="text-[10px] font-semibold mono px-2 py-0.5 rounded transition-colors"
                style={{
                  background: active ? 'var(--bg-surface-3)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: `1px solid ${active ? 'var(--border-default)' : 'transparent'}`,
                  cursor: 'pointer',
                }}
              >
                {FUND_SHORT[id]}
              </button>
            </Tip>
          )
        })}
      </div>

      <Divider />

      {/* Qty */}
      <div className="flex items-center gap-1.5">
        <span className="text-[9px] font-semibold tracking-widest uppercase flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
          QTY
        </span>
        <input
          type="number"
          min="1"
          value={qty}
          onChange={e => onQtyChange(Math.max(1, parseInt(e.target.value) || 1))}
          style={{
            width: '72px',
            padding: '2px 6px',
            borderRadius: '4px',
            border: '1px solid var(--border-default)',
            background: 'var(--bg-surface-2)',
            color: 'var(--text-primary)',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
          }}
        />
      </div>

      <Divider />

      <span className="text-[9px] mono" style={{ color: 'var(--text-muted)' }}>
        Market order · 0.15% commission
      </span>
    </div>
  )
}
