import type { PriceHistoryPoint, Stock } from '../../types/market'
import type { TradeIntent } from '../../types/portfolio'
import { StockChart } from './StockChart'
import { Tip } from '../ui/Tip'

interface Props {
  stock: Stock
  history: PriceHistoryPoint[]
  latestPrice: number | null
  onTrade: (intent: TradeIntent) => void
  locked?: boolean
  unlockAt?: number
}

const VOLATILITY_LABEL: Record<string, string> = {
  VERY_LOW: 'VL', LOW: 'L', MEDIUM: 'M', HIGH: 'H', VERY_HIGH: 'VH',
}

const VOLATILITY_TIP: Record<string, string> = {
  VERY_LOW:  'Very Low volatility, moves ~0.1% per tick.\nStable and low-risk. Typical: utilities, real estate.',
  LOW:       'Low volatility, moves ~0.2% per tick.\nRelatively stable. Typical: infrastructure.',
  MEDIUM:    'Medium volatility, moves ~0.4% per tick.\nBalanced risk and return. Typical: financials, media.',
  HIGH:      'High volatility, moves ~0.7% per tick.\nHigher risk and higher potential return. Typical: tech.',
  VERY_HIGH: 'Very High volatility, moves ~1.2% per tick.\nSpeculative. Large swings and highest risk. Typical: pharma, mining.',
}

const SECTOR_LABEL: Record<string, string> = {
  TECHNOLOGY: 'TECH', INFRASTRUCTURE: 'INFRA', UTILITIES: 'UTIL',
  HEALTHCARE: 'HLTH', COMMODITIES: 'CMDTY', FINANCIAL: 'FIN',
  PROPERTY: 'PROP', CONSUMER: 'CONS',
}

const SECTOR_TIP: Record<string, string> = {
  TECHNOLOGY:     'Technology sector',
  INFRASTRUCTURE: 'Infrastructure sector',
  UTILITIES:      'Utilities sector',
  HEALTHCARE:     'Healthcare / Pharmaceuticals sector',
  COMMODITIES:    'Commodities / Natural resources sector',
  FINANCIAL:      'Financial services sector',
  PROPERTY:       'Property / Real estate sector',
  CONSUMER:       'Consumer goods & media sector',
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  )
}

export function StockCard({ stock, history, latestPrice, onTrade, locked = false, unlockAt }: Props) {
  const displayPrice = latestPrice ?? stock.currentPrice
  const change = displayPrice - stock.startingPrice
  const changePct = (change / stock.startingPrice) * 100
  const isUp = change >= 0

  const unlockDisplay = unlockAt ? `${(unlockAt / 1_000_000).toFixed(1)}M SEK AUM` : null

  const priceTip = `Current price: ${displayPrice.toFixed(2)} SEK\nStart price: ${stock.startingPrice.toFixed(2)} SEK\nChange: ${isUp ? '+' : ''}${changePct.toFixed(2)}% since simulation start`

  const tickerTip = `${stock.name}\nSector: ${stock.sector.charAt(0) + stock.sector.slice(1).toLowerCase()}\nStarting price: ${stock.startingPrice.toFixed(2)} SEK`

  if (locked) {
    return (
      <div className="card flex flex-col gap-2 p-3 relative overflow-hidden" style={{ opacity: 0.45, cursor: 'not-allowed' }}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="mono font-bold text-sm" style={{ color: 'var(--text-muted)' }}>{stock.ticker}</span>
              <span className="tag" style={{ opacity: 0.6 }}>{VOLATILITY_LABEL[stock.volatility]}</span>
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{stock.name}</div>
          </div>
          <div className="text-right flex flex-col gap-0.5">
            <div className="mono font-semibold text-sm" style={{ color: 'var(--text-muted)' }}>{displayPrice.toFixed(2)}</div>
            <div className="mono text-[10px]" style={{ color: 'var(--text-muted)' }}>{SECTOR_LABEL[stock.sector]}</div>
          </div>
        </div>

        <div className="flex-1 min-h-0" style={{ filter: 'grayscale(1)' }}>
          <StockChart ticker={stock.ticker} history={history} latestPrice={latestPrice} />
        </div>

        <Tip text={`This instrument is locked.\nGrow your total AUM to ${unlockDisplay} to unlock trading in ${stock.ticker}.\n\nYour funds can still hold existing positions.`}>
          <div className="flex items-center justify-center gap-1.5 py-1.5 rounded"
            style={{ backgroundColor: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)', cursor: 'not-allowed' }}>
            <LockIcon />
            <span className="text-[10px] mono font-semibold" style={{ color: 'var(--text-muted)' }}>
              {unlockDisplay ? `Unlocks at ${unlockDisplay}` : 'Locked'}
            </span>
          </div>
        </Tip>
      </div>
    )
  }

  return (
    <div className="card flex flex-col gap-2 p-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <Tip text={tickerTip}>
              <span className="mono font-bold text-sm cursor-default" style={{ color: 'var(--text-primary)' }}>
                {stock.ticker}
              </span>
            </Tip>
            <Tip text={VOLATILITY_TIP[stock.volatility]}>
              <span className="tag cursor-default">{VOLATILITY_LABEL[stock.volatility]}</span>
            </Tip>
            <Tip text={SECTOR_TIP[stock.sector]}>
              <span className="text-[9px] mono cursor-default" style={{ color: 'var(--text-muted)' }}>
                {SECTOR_LABEL[stock.sector]}
              </span>
            </Tip>
          </div>
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{stock.name}</div>
        </div>

        <Tip text={priceTip}>
          <div className="text-right flex flex-col gap-0.5 cursor-default">
            <div className="mono font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              {displayPrice.toFixed(2)}
            </div>
            <div className="mono text-[10px] font-medium" style={{ color: isUp ? 'var(--color-positive)' : 'var(--color-negative)' }}>
              {isUp ? '▲' : '▼'} {Math.abs(changePct).toFixed(2)}%
            </div>
          </div>
        </Tip>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0">
        <StockChart ticker={stock.ticker} history={history} latestPrice={latestPrice} />
      </div>

      {/* Buy / Sell buttons */}
      <div className="flex gap-1.5">
        <Tip text={`Buy ${stock.ticker}, open a long position.\nCommission: 0.15% of notional for market orders.\nLimit orders have no commission until filled.`}>
          <button
            onClick={() => onTrade({ ticker: stock.ticker, direction: 'BUY' })}
            className="flex-1 py-1 text-[10px] font-bold mono rounded transition-colors"
            style={{
              backgroundColor: 'var(--color-positive-dim)',
              color: 'var(--color-positive)',
              border: '1px solid var(--green-700)',
              cursor: 'pointer',
            }}
          >
            BUY
          </button>
        </Tip>
        <Tip text={`Sell ${stock.ticker}, reduce or close a position.\nCommission: 0.15% of notional for market orders.\nLimit orders have no commission until filled.`}>
          <button
            onClick={() => onTrade({ ticker: stock.ticker, direction: 'SELL' })}
            className="flex-1 py-1 text-[10px] font-bold mono rounded transition-colors"
            style={{
              backgroundColor: 'var(--color-negative-dim)',
              color: 'var(--color-negative)',
              border: '1px solid #7a1a1c',
              cursor: 'pointer',
            }}
          >
            SELL
          </button>
        </Tip>
      </div>
    </div>
  )
}
