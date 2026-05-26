import type { PriceHistoryPoint, Stock } from '../types/market'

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

export async function advanceDay(): Promise<GameState> {
  const res = await fetch(`${BASE}/game/advance-day`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to advance day')
  return res.json()
}
