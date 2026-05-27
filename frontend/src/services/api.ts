import type { PriceHistoryPoint, Stock } from '../types/market'
import type { FundType, TradeDirection, OrderType } from '../types/portfolio'

const BASE = '/api'

export async function fetchStocks(): Promise<Stock[]> {
  const res = await fetch(`${BASE}/market/stocks`)
  if (!res.ok) throw new Error('Failed to fetch stocks')
  return res.json()
}

export async function fetchPriceHistory(ticker: string): Promise<PriceHistoryPoint[]> {
  const res = await fetch(`${BASE}/market/stocks/${ticker}/history`)
  if (!res.ok) throw new Error(`Failed to fetch history for ${ticker}`)
  return res.json()
}

export interface GameState {
  currentDay: number
  totalDays: number
  tutorialCompleted: boolean
  startedAt: string | null
  lastAdvancedAt: string | null
}

export async function fetchGameState(): Promise<GameState> {
  const res = await fetch(`${BASE}/game/state`)
  if (!res.ok) throw new Error('Failed to fetch game state')
  return res.json()
}

export async function startGame(): Promise<GameState> {
  const res = await fetch(`${BASE}/game/start`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to start game')
  return res.json()
}

export async function resetGame(): Promise<GameState> {
  const res = await fetch(`${BASE}/game/reset`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to reset game')
  return res.json()
}

export async function advanceDay(): Promise<GameState> {
  const res = await fetch(`${BASE}/game/advance-day`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to advance day')
  return res.json()
}

export interface ApiPosition {
  ticker: string
  quantity: number
  avgCost: number
}

export interface ApiFund {
  id: FundType
  name: string
  startingAum: number
  cash: number
  compliance: 'OK' | 'WARNING' | 'BREACH'
  positions: ApiPosition[]
}

export async function unlockFund(fundId: string): Promise<void> {
  await fetch(`${BASE}/funds/unlock/${fundId}`, { method: 'POST' })
}

export async function fetchFunds(): Promise<ApiFund[]> {
  const res = await fetch(`${BASE}/funds`)
  if (!res.ok) throw new Error('Failed to fetch funds')
  return res.json()
}

export interface SubmitTradeRequest {
  fundId: FundType
  ticker: string
  direction: TradeDirection
  quantity: number
  orderType: OrderType
  limitPrice?: number
}

export interface ApiTrade {
  id: string
  simTime: string
  ticker: string
  direction: TradeDirection
  quantity: number
  price: number
  actor: string
  actorType: 'PLAYER' | 'BOT'
  status: string
}

export interface TradeError {
  code: string
  violations: string[]
}

export async function submitTrade(req: SubmitTradeRequest): Promise<ApiTrade> {
  const res = await fetch(`${BASE}/trades`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) {
    const err: TradeError = await res.json()
    throw Object.assign(new Error(err.violations.join(', ')), { tradeError: err })
  }
  return res.json()
}

export async function fetchTrades(): Promise<ApiTrade[]> {
  const res = await fetch(`${BASE}/trades`)
  if (!res.ok) throw new Error('Failed to fetch trades')
  return res.json()
}

export interface ScoreDto {
  day: number
  performancePts: number
  compliancePts: number
  efficiencyPts: number
  reconciliationPts: number
  total: number
  label: string
}

export async function fetchScore(): Promise<ScoreDto> {
  const res = await fetch(`${BASE}/score/today`)
  if (!res.ok) throw new Error('Failed to fetch score')
  return res.json()
}
