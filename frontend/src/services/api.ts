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
