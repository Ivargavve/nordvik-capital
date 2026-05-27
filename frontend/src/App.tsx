import { useCallback, useEffect, useRef, useState } from 'react'
import type { PriceHistoryPoint, PriceTick, Stock } from './types/market'
import type { BlotterEntry, TradeIntent, FundType } from './types/portfolio'
import { fetchGameState, fetchPriceHistory, fetchStocks, fetchScore, fetchTrades, startGame, resetGame, unlockFund } from './services/api'
import type { GameState, ScoreDto } from './services/api'
import { FUND_UNLOCK_AUM, WIN_AUM } from './mocks/gameState'
import { usePriceFeed } from './hooks/usePriceFeed'
import { useSimulatedClock } from './hooks/useSimulatedClock'
import { usePortfolioState } from './hooks/usePortfolioState'
import { TopBar } from './components/layout/TopBar'
import { MarketOverview } from './components/MarketOverview/MarketOverview'
import { TradeBlotter } from './components/Blotter/TradeBlotter'
import { PortfolioPanel } from './components/Portfolio/PortfolioPanel'
import { TradeDrawer } from './components/Trade/TradeDrawer'
import { QuickTradeBar } from './components/Trade/QuickTradeBar'
import { TutorialModal } from './components/Tutorial/TutorialModal'
import { WinModal } from './components/WinModal'
import { SettingsModal } from './components/Settings/SettingsModal'

export default function App() {
  const [stocks, setStocks]           = useState<Stock[]>([])
  const [histories, setHistories]     = useState<Record<string, PriceHistoryPoint[]>>({})
  const [latestPrices, setLatestPrices] = useState<Record<string, number>>({})
  const [blotter, setBlotter]         = useState<BlotterEntry[]>([])
  const [tradeIntent, setTradeIntent] = useState<TradeIntent | null>(null)
  const [loading, setLoading]         = useState(true)
  const [gameState, setGameState]     = useState<GameState | null>(null)
  const [startingGame, setStartingGame] = useState(false)
  const [score, setScore]             = useState<ScoreDto | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [quickFund, setQuickFund] = useState<FundType>('GROWTH')
  const [quickQty, setQuickQty] = useState<number>(10000)
  const [gameWon, setGameWon] = useState(false)
  const unlockedFundsRef = useRef(new Set<string>())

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
      fetchTrades().then((trades) => setBlotter(trades as BlotterEntry[])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  // Poll score every 10 seconds
  useEffect(() => {
    const loadScore = () => fetchScore().then(setScore).catch(() => {})
    loadScore()
    const id = setInterval(loadScore, 10_000)
    return () => clearInterval(id)
  }, [])

  // AUM milestone checker — fund unlocks and win detection
  useEffect(() => {
    if (!gameState || gameState.currentDay === 0 || portfolio.totalAum <= 0) return

    if (portfolio.totalAum >= WIN_AUM && !gameWon) {
      setGameWon(true)
      return
    }

    for (const [fundId, threshold] of Object.entries(FUND_UNLOCK_AUM)) {
      if (portfolio.totalAum >= threshold && !unlockedFundsRef.current.has(fundId)) {
        unlockedFundsRef.current.add(fundId)
        unlockFund(fundId).then(() => portfolio.reloadFunds()).catch(() => {})
      }
    }
  }, [portfolio.totalAum, gameState, gameWon])

  const handleReset = useCallback(async () => {
    const state = await resetGame()
    setGameState(state)
    setBlotter([])
    setScore(null)
    setHistories({})
    setGameWon(false)
    unlockedFundsRef.current.clear()
    const data = await fetchStocks()
    setStocks(data)
    setLatestPrices(Object.fromEntries(data.map((s) => [s.ticker, s.currentPrice])))
    portfolio.reloadFunds()
  }, [portfolio])

  const handleStart = useCallback(async () => {
    setStartingGame(true)
    try {
      const state = await startGame()
      setGameState(state)
      // Portfolio will auto-load via usePortfolioState polling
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

  const onTrade = useCallback((entry: BlotterEntry) => {
    setBlotter((prev) => [entry, ...prev])
  }, [])

  usePriceFeed(onTick, onTrade)

  const showTutorial = !loading && gameState !== null && gameState.currentDay === 0

  const nrdx30ChangePct = (() => {
    if (stocks.length === 0) return 0
    const totalStart   = stocks.reduce((s, st) => s + st.startingPrice, 0)
    const totalCurrent = stocks.reduce((s, st) => s + (latestPrices[st.ticker] ?? st.currentPrice), 0)
    return ((totalCurrent - totalStart) / totalStart) * 100
  })()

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
        scoreTotal={score?.total ?? 0}
        scoreLabel={score?.label ?? ''}
        onSettingsClick={() => setSettingsOpen(true)}
      />

      <QuickTradeBar
        funds={portfolio.funds}
        activeFund={quickFund}
        qty={quickQty}
        onFundChange={setQuickFund}
        onQtyChange={setQuickQty}
      />

      {showTutorial && (
        <TutorialModal onStart={handleStart} loading={startingGame} />
      )}

      {settingsOpen && (
        <SettingsModal onClose={() => setSettingsOpen(false)} onReset={handleReset} />
      )}

      {gameWon && (
        <WinModal
          totalAum={portfolio.totalAum}
          currentDay={gameState?.currentDay ?? 0}
          nrdx30ChangePct={nrdx30ChangePct}
          onPlayAgain={handleReset}
        />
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
              quickFund={quickFund}
              quickQty={quickQty}
              onQuickTradeSuccess={portfolio.reloadFunds}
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
        onTradeSuccess={portfolio.reloadFunds}
      />

    </div>
  )
}
