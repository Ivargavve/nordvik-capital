import { useEffect, useRef } from 'react'
import type { BlotterEntry } from '../../types/portfolio'
import { Tip } from '../ui/Tip'

interface Props {
  entries: BlotterEntry[]
}

const BOT_COLOR: Record<string, string> = {
  'Apex Momentum Fund':   'var(--sky-400)',
  'Fjord Value Partners': 'var(--green-400)',
  'Retail Flow':          'var(--text-muted)',
  'Northgate Arb Desk':   'var(--color-warning)',
}

const BOT_TIP: Record<string, string> = {
  'Apex Momentum Fund':   'Momentum strategy.\nBuys when a stock is up >2% over the last 10 ticks.\nSells when down >2%. Fires every 5 seconds.',
  'Fjord Value Partners': 'Mean-reversion strategy.\nBuys when price is >5% below its 50-tick moving average.\nSells when >5% above. Fires every 5 seconds.',
  'Retail Flow':          'Retail noise — random small trades simulating\nindividual investor activity. No strategy.',
  'Northgate Arb Desk':   'Arbitrage desk.\nExploits internal cross reference prices that deviate\n>0.5% from current market price. Fires every 5 seconds.',
}

export function TradeBlotter({ entries }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [entries.length])

  return (
    <aside
      className="flex flex-col flex-shrink-0 border-l"
      style={{ width: '280px', backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}>
        <Tip text={'Real-time feed of all executed trades across the market.\nIncludes your orders and all algorithmic bot activity.\nNewest trades appear at the top.'}>
          <span className="text-xs font-semibold cursor-default" style={{ color: 'var(--text-secondary)' }}>
            LIVE BLOTTER
          </span>
        </Tip>
        <Tip text="Total number of trades executed in this session.">
          <span className="tag cursor-default">{entries.length} TRADES</span>
        </Tip>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-xs" style={{ color: 'var(--text-muted)' }}>
            Waiting for market activity...
          </div>
        ) : (
          [...entries].reverse().map((entry) => (
            <BlotterRow key={entry.id} entry={entry} />
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </aside>
  )
}

function BlotterRow({ entry }: { entry: BlotterEntry }) {
  const isBuy = entry.direction === 'BUY'
  const actorColor = entry.actorType === 'PLAYER'
    ? 'var(--green-500)'
    : BOT_COLOR[entry.actor] ?? 'var(--text-muted)'

  const actorTip = entry.actorType === 'PLAYER'
    ? `Your trade, executed as CIO of ${entry.actor}.`
    : (BOT_TIP[entry.actor] ?? entry.actor)

  const notional = (entry.quantity * entry.price).toLocaleString('en', { maximumFractionDigits: 0 })

  return (
    <div className="px-3 py-2 border-b flex flex-col gap-0.5 transition-colors"
      style={{ borderColor: 'var(--border-subtle)', cursor: 'default' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Tip text={isBuy
            ? `Executed buy — shares purchased and added to position.`
            : `Executed sell — shares sold and removed from position.`}>
            <span className="text-[10px] font-bold mono px-1 rounded cursor-default"
              style={{
                color: isBuy ? 'var(--green-500)' : 'var(--color-negative)',
                backgroundColor: isBuy ? 'var(--color-positive-dim)' : 'var(--color-negative-dim)',
              }}>
              {isBuy ? 'BOUGHT' : 'SOLD'}
            </span>
          </Tip>
          <span className="text-xs font-bold mono" style={{ color: 'var(--text-primary)' }}>
            {entry.ticker}
          </span>
        </div>
        <Tip text="Simulated market time when this trade was executed.">
          <span className="text-[10px] mono cursor-default" style={{ color: 'var(--text-muted)' }}>
            {entry.simTime}
          </span>
        </Tip>
      </div>

      <div className="flex items-center justify-between">
        <Tip text={actorTip}>
          <span className="text-[10px] truncate cursor-default" style={{ color: actorColor, maxWidth: '160px' }}>
            {entry.actor}
          </span>
        </Tip>
        <Tip text={`${entry.quantity.toLocaleString()} shares at ${entry.price.toFixed(2)} SEK each.\nNotional value: ${notional} SEK`}>
          <span className="text-[10px] mono cursor-default" style={{ color: 'var(--text-secondary)' }}>
            {entry.quantity.toLocaleString()} @ {entry.price.toFixed(2)}
          </span>
        </Tip>
      </div>
    </div>
  )
}
