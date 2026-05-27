import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchFunds, type ApiFund } from '../services/api'
import type { ComputedFund, ComputedPosition, FundType } from '../types/portfolio'

export function usePortfolioState(latestPrices: Record<string, number>) {
  const [funds, setFunds] = useState<ApiFund[]>([])

  const load = useCallback(async () => {
    try {
      const data = await fetchFunds()
      setFunds(data)
    } catch {
      // funds not seeded yet (game not started) — stay empty
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 5000)
    return () => clearInterval(id)
  }, [load])

  const positions = useMemo<ComputedPosition[]>(() =>
    funds.flatMap((fund) =>
      fund.positions.map((pos) => {
        const currentPrice = latestPrices[pos.ticker] ?? pos.avgCost
        const currentValue = pos.quantity * currentPrice
        const pnl = (currentPrice - pos.avgCost) * pos.quantity
        const pnlPct = ((currentPrice - pos.avgCost) / pos.avgCost) * 100
        return {
          fundId: fund.id as FundType,
          ticker: pos.ticker,
          quantity: pos.quantity,
          avgCost: pos.avgCost,
          currentPrice,
          currentValue,
          pnl,
          pnlPct,
        }
      })
    ),
    [funds, latestPrices]
  )

  const computedFunds = useMemo<ComputedFund[]>(() =>
    funds.map((fund) => {
      const fundPositions = positions.filter((p) => p.fundId === fund.id)
      const equityValue = fundPositions.reduce((sum, p) => sum + p.currentValue, 0)
      const nav = fund.cash + equityValue
      const pnl = nav - fund.startingAum
      const pnlPct = (pnl / fund.startingAum) * 100
      const cashPct = nav > 0 ? (fund.cash / nav) * 100 : 0
      const equityPct = nav > 0 ? (equityValue / nav) * 100 : 0
      return { ...fund, nav, equityValue, pnl, pnlPct, cashPct, equityPct }
    }),
    [funds, positions]
  )

  const totalAum = useMemo(
    () => computedFunds.reduce((sum, f) => sum + f.nav, 0),
    [computedFunds]
  )

  return { funds: computedFunds, positions, totalAum, reloadFunds: load }
}
