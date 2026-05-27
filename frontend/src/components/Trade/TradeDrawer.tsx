import { useEffect, useState } from 'react'
import type { ComputedFund } from '../../types/portfolio'
import type { TradeIntent } from '../../types/portfolio'
import type { Stock } from '../../types/market'
import { submitTrade, type TradeError } from '../../services/api'

interface Props {
  intent: TradeIntent | null
  onClose: () => void
  stocks: Stock[]
  funds: ComputedFund[]
  latestPrices: Record<string, number>
  onTradeSuccess: () => void
}

const COMMISSION_RATE = 0.0015

export function TradeDrawer({ intent, onClose, stocks, funds, latestPrices, onTradeSuccess }: Props) {
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY')
  const [selectedFund, setSelectedFund] = useState<string>('GROWTH')
  const [selectedTicker, setSelectedTicker] = useState<string>('NTEK')
  const [quantity, setQuantity] = useState<string>('100')
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET')
  const [limitPrice, setLimitPrice] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (intent) {
      setDirection(intent.direction)
      setSelectedTicker(intent.ticker)
      setSubmitted(false)
      setError(null)
    }
  }, [intent])

  const currentPrice = latestPrices[selectedTicker] ?? stocks.find(s => s.ticker === selectedTicker)?.currentPrice ?? 0
  const qty = parseInt(quantity) || 0
  const execPrice = orderType === 'MARKET' ? currentPrice : (parseFloat(limitPrice) || currentPrice)
  const notional = qty * execPrice
  const commission = orderType === 'MARKET' ? notional * COMMISSION_RATE : 0
  const totalCost = notional + commission
  const fund = funds.find(f => f.id === selectedFund)
  const availableCash = fund?.cash ?? 0
  const cashSufficient = direction === 'SELL' || totalCost <= availableCash
  const canSubmit = cashSufficient && qty > 0 && !submitting && !submitted

  async function handleSubmit() {
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      await submitTrade({
        fundId: selectedFund as 'GROWTH' | 'INCOME' | 'BALANCED',
        ticker: selectedTicker,
        direction,
        quantity: qty,
        orderType,
        limitPrice: orderType === 'LIMIT' ? parseFloat(limitPrice) : undefined,
      })
      setSubmitted(true)
      onTradeSuccess()
      setTimeout(() => {
        setSubmitted(false)
        onClose()
      }, 1500)
    } catch (err: unknown) {
      const tradeErr = (err as { tradeError?: TradeError }).tradeError
      setError(tradeErr ? tradeErr.violations[0] : 'Order rejected')
    } finally {
      setSubmitting(false)
    }
  }

  if (!intent) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ backgroundColor: 'rgba(7, 13, 26, 0.6)' }}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col"
        style={{
          width: '340px',
          backgroundColor: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-default)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            NEW ORDER
          </span>
          <button
            onClick={onClose}
            className="text-lg leading-none px-1"
            style={{ color: 'var(--text-muted)', background: 'none', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
          {/* Buy / Sell toggle */}
          <div className="flex rounded overflow-hidden" style={{ border: '1px solid var(--border-default)' }}>
            {(['BUY', 'SELL'] as const).map((d) => (
              <button
                key={d}
                onClick={() => { setDirection(d); setError(null) }}
                className="flex-1 py-2 text-xs font-bold mono tracking-wider transition-colors"
                style={{
                  background: direction === d
                    ? (d === 'BUY' ? 'var(--color-positive-dim)' : 'var(--color-negative-dim)')
                    : 'transparent',
                  color: direction === d
                    ? (d === 'BUY' ? 'var(--color-positive)' : 'var(--color-negative)')
                    : 'var(--text-muted)',
                  cursor: 'pointer',
                }}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Stock */}
          <Field label="Stock">
            <select value={selectedTicker} onChange={e => setSelectedTicker(e.target.value)} style={selectStyle}>
              {stocks.map(s => (
                <option key={s.ticker} value={s.ticker}>
                  {s.ticker}: {s.name}
                </option>
              ))}
            </select>
          </Field>

          {/* Fund */}
          <Field label="Fund">
            <select value={selectedFund} onChange={e => setSelectedFund(e.target.value)} style={selectStyle}>
              {funds.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </Field>

          {/* Quantity */}
          <Field label="Quantity">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              style={inputStyle}
            />
          </Field>

          {/* Order type */}
          <Field label="Order Type">
            <div className="flex gap-2">
              {(['MARKET', 'LIMIT'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className="flex-1 py-1.5 text-xs font-semibold mono rounded transition-colors"
                  style={{
                    background: orderType === t ? 'var(--bg-surface-3)' : 'var(--bg-surface-2)',
                    color: orderType === t ? 'var(--text-primary)' : 'var(--text-muted)',
                    border: `1px solid ${orderType === t ? 'var(--border-default)' : 'var(--border-subtle)'}`,
                    cursor: 'pointer',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>

          {/* Limit price input */}
          {orderType === 'LIMIT' && (
            <Field label="Limit Price (SEK)">
              <input
                type="number"
                step="0.01"
                placeholder={currentPrice.toFixed(2)}
                value={limitPrice}
                onChange={e => setLimitPrice(e.target.value)}
                style={inputStyle}
              />
            </Field>
          )}

          {/* Pre-trade summary */}
          <div
            className="rounded p-3 flex flex-col gap-2"
            style={{ backgroundColor: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)' }}
          >
            <span className="text-[9px] font-semibold tracking-widest" style={{ color: 'var(--text-muted)' }}>
              PRE-TRADE SUMMARY
            </span>

            <SummaryRow label="Market Price"   value={`${currentPrice.toFixed(2)} SEK`} />
            <SummaryRow label="Quantity"        value={qty.toLocaleString()} />
            <SummaryRow label="Notional"        value={`${notional.toLocaleString('en', { maximumFractionDigits: 0 })} SEK`} />
            {orderType === 'MARKET' && (
              <SummaryRow label="Commission (0.15%)" value={`${commission.toFixed(0)} SEK`} highlight />
            )}
            <div className="border-t pt-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <SummaryRow
                label={direction === 'BUY' ? 'Total Cost' : 'Proceeds'}
                value={`${totalCost.toLocaleString('en', { maximumFractionDigits: 0 })} SEK`}
                bold
              />
              {direction === 'BUY' && (
                <SummaryRow
                  label="Available Cash"
                  value={`${availableCash.toLocaleString('en', { maximumFractionDigits: 0 })} SEK`}
                  valueColor={cashSufficient ? 'var(--color-positive)' : 'var(--color-negative)'}
                />
              )}
            </div>

            {/* Compliance / error feedback */}
            {error ? (
              <div className="flex items-start gap-1.5 pt-1">
                <span className="w-2 h-2 rounded-full mt-0.5 flex-shrink-0" style={{ backgroundColor: 'var(--color-negative)' }} />
                <span className="text-[10px] mono" style={{ color: 'var(--color-negative)' }}>{error}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pt-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: cashSufficient ? 'var(--color-positive)' : 'var(--color-negative)' }}
                />
                <span className="text-[10px] mono" style={{ color: cashSufficient ? 'var(--color-positive)' : 'var(--color-negative)' }}>
                  {cashSufficient ? 'Pre-flight check passed' : 'Insufficient cash for this order'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="px-4 py-3 flex-shrink-0 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitted}
            className="w-full py-2.5 rounded text-sm font-bold mono tracking-wider transition-all"
            style={{
              background: submitted
                ? 'var(--color-positive-dim)'
                : canSubmit
                ? (direction === 'BUY' ? 'var(--green-600)' : 'var(--color-negative)')
                : 'var(--bg-surface-3)',
              color: submitted ? 'var(--color-positive)' : canSubmit ? '#fff' : 'var(--text-muted)',
              cursor: canSubmit ? 'pointer' : 'not-allowed',
            }}
          >
            {submitted ? '✓ ORDER SUBMITTED' : submitting ? 'SUBMITTING...' : `SUBMIT ${direction} ORDER`}
          </button>
          {orderType === 'LIMIT' && (
            <p className="text-[9px] text-center mt-1.5" style={{ color: 'var(--text-muted)' }}>
              Limit orders execute only when market reaches your price · expires EOD
            </p>
          )}
        </div>
      </div>
    </>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[9px] font-semibold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function SummaryRow({ label, value, highlight, bold, valueColor }: {
  label: string; value: string; highlight?: boolean; bold?: boolean; valueColor?: string
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-[10px]" style={{ color: highlight ? 'var(--color-warning)' : 'var(--text-muted)' }}>
        {label}
      </span>
      <span
        className={`text-[10px] mono ${bold ? 'font-bold' : ''}`}
        style={{ color: valueColor ?? (bold ? 'var(--text-primary)' : 'var(--text-secondary)') }}
      >
        {value}
      </span>
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '6px 8px',
  borderRadius: '6px',
  border: '1px solid var(--border-default)',
  background: 'var(--bg-surface-2)',
  color: 'var(--text-primary)',
  fontSize: '12px',
  fontFamily: 'var(--font-mono)',
  cursor: 'pointer',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '6px 8px',
  borderRadius: '6px',
  border: '1px solid var(--border-default)',
  background: 'var(--bg-surface-2)',
  color: 'var(--text-primary)',
  fontSize: '12px',
  fontFamily: 'var(--font-mono)',
}
