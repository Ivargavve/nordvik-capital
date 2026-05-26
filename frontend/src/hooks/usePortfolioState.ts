import { useMemo } from 'react'
import { MOCK_FUNDS, MOCK_POSITIONS } from '../mocks/gameState'
import type { ComputedFund, ComputedPosition } from '../types/portfolio'

export function usePortfolioState(latestPrices: Record<string, number>) {
  const positions = useMemo<ComputedPosition[]>(() =>
    MOCK_POSITIONS.map((pos) => {
      const currentPrice = latestPrices[pos.ticker] ?? pos.avgCost
      const currentValue = pos.quantity * currentPrice
      const pnl = (currentPrice - pos.avgCost) * pos.quantity
      const pnlPct = ((currentPrice - pos.avgCost) / pos.avgCost) * 100
      return { ...pos, currentPrice, currentValue, pnl, pnlPct }
    }),
    [latestPrices]
  )

  const funds = useMemo<ComputedFund[]>(() =>
    MOCK_FUNDS.map((fund) => {
      const fundPositions = positions.filter((p) => p.fundId === fund.id)
      const equityValue = fundPositions.reduce((sum, p) => sum + p.currentValue, 0)
      const nav = fund.cash + equityValue
      const pnl = nav - fund.startingAum
      const pnlPct = (pnl / fund.startingAum) * 100
      const cashPct = (fund.cash / nav) * 100
      const equityPct = (equityValue / nav) * 100
      return { ...fund, nav, equityValue, pnl, pnlPct, cashPct, equityPct }
    }),
    [positions]
  )

  const totalAum = useMemo(
    () => funds.reduce((sum, f) => sum + f.nav, 0),
    [funds]
  )

  return { funds, positions, totalAum }
}
