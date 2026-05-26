import { useCallback, useEffect, useState } from 'react'
import type { PriceHistoryPoint, PriceTick, Stock } from './types/market'
import type { BlotterEntry, TradeIntent } from './types/portfolio'
import { fetchGameState, fetchPriceHistory, fetchStocks, startGame } from './services/api'
import type { GameState } from './services/api'
import { usePriceFeed } from './hooks/usePriceFeed'
import { useSimulatedClock } from './hooks/useSimulatedClock'
import { usePortfolioState } from './hooks/usePortfolioState'
import { TopBar } from './components/layout/TopBar'
import { MarketOverview } from './components/MarketOverview/MarketOverview'
import { TradeBlotter } from './components/Blotter/TradeBlotter'
import { PortfolioPanel } from './components/Portfolio/PortfolioPanel'
import { TradeDrawer } from './components/Trade/TradeDrawer'
import { TutorialModal } from './components/Tutorial/TutorialModal'
import { MOCK_BLOTTER } from './mocks/gameState'

export default function App() {
  const [stocks, setStocks]           = useState<Stock[]>([])
  const [histories, setHistories]     = useState<Record<string, PriceHistoryPoint[]>>({})
  const [latestPrices, setLatestPrices] = useState<Record<string, number>>({})
  const [blotter, setBlotter]         = useState<BlotterEntry[]>(MOCK_BLOTTER)
  const [tradeIntent, setTradeIntent] = useState<TradeIntent | null>(null)
  const [loading, setLoading]         = useState(true)
  const [gameState, setGameState]     = useState<GameState | null>(null)
  const [startingGame, setStartingGame] = useState(false)

  const clock     = useSimulatedClock()
  const portfolio = usePortfolioState(latestPrices)

  useEffect(() => {
    Promise.all([
      fetchStocks().then(async (data) => {
        setStocks(data)
        const entries = await Promise.all(
          data.map(async (s) => [s.ticker, await fetchPriceHistory(s.ticker)] as const)
        )
        setHistories(Object.fromEntries(entries))
      }),
      fetchGameState().then(setGameState),
    ]).finally(() => setLoading(false))
  }, [])

  const handleStart = useCallback(async () => {
    setStartingGame(true)
    try {
      const state = await startGame()
      setGameState(state)
    } finally {
      setStartingGame(false)
    }
  }, [])

  const onTick = useCallback((ticks: PriceTick[]) => {
    setLatestPrices((prev) => {
      const next = { ...prev }
      for (const t of ticks) next[t.ticker] = t.price
      return next
    })
  }, [])

  const { connected } = usePriceFeed(onTick)

  const showTutorial = !loading && gameState !== null && gameState.currentDay === 0

  return (
    <div
      className="flex flex-col"
      style={{ height: '100vh', overflow: 'hidden', backgroundColor: 'var(--bg-base)' }}
    >
      <TopBar
        stocks={stocks}
        latestPrices={latestPrices}
        totalAum={portfolio.totalAum}
        timeStr={clock.timeStr}
        phase={clock.phase}
        currentDay={gameState?.currentDay ?? 0}
        totalDays={gameState?.totalDays ?? 30}
      />

      {showTutorial && (
        <TutorialModal onStart={handleStart} loading={startingGame} />
      )}

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left column */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center flex-1 gap-3" style={{ color: 'var(--text-muted)' }}>
              <img src="/logo.webp" alt="" className="h-10 w-auto opacity-40 animate-pulse" />
              <span className="text-xs mono">Loading market data...</span>
            </div>
          ) : (
            <MarketOverview
              stocks={stocks}
              histories={histories}
              latestPrices={latestPrices}
              totalAum={portfolio.totalAum}
              onTrade={setTradeIntent}
            />
          )}

          <PortfolioPanel
            funds={portfolio.funds}
            positions={portfolio.positions}
          />
        </div>

        {/* Right column — blotter */}
        <TradeBlotter entries={blotter} />
      </div>

      {/* Trade drawer overlay */}
      <TradeDrawer
        intent={tradeIntent}
        onClose={() => setTradeIntent(null)}
        stocks={stocks}
        funds={portfolio.funds}
        latestPrices={latestPrices}
      />

    </div>
  )
}
