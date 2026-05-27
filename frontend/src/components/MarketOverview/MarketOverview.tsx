import type { PriceHistoryPoint, Stock } from '../../types/market'
import type { TradeIntent, FundType } from '../../types/portfolio'
import { UNLOCK_THRESHOLDS } from '../../mocks/gameState'
import { StockCard } from './StockCard'

interface Props {
  stocks: Stock[]
  histories: Record<string, PriceHistoryPoint[]>
  latestPrices: Record<string, number>
  totalAum: number
  quickFund: FundType
  quickQty: number
  onQuickTradeSuccess: () => void
  onTrade: (intent: TradeIntent) => void
}

export function MarketOverview({ stocks, histories, latestPrices, totalAum, quickFund, quickQty, onQuickTradeSuccess, onTrade }: Props) {
  return (
    <div className="flex-1 overflow-auto p-3">
      <div className="grid grid-cols-4 grid-rows-2 gap-3 h-full">
        {stocks.map((stock) => {
          const threshold = UNLOCK_THRESHOLDS[stock.ticker]
          const locked = threshold !== undefined && totalAum < threshold
          return (
            <StockCard
              key={stock.ticker}
              stock={stock}
              history={histories[stock.ticker] ?? []}
              latestPrice={latestPrices[stock.ticker] ?? null}
              quickFund={quickFund}
              quickQty={quickQty}
              onQuickTradeSuccess={onQuickTradeSuccess}
              onTrade={onTrade}
              locked={locked}
              unlockAt={threshold}
            />
          )
        })}
      </div>
    </div>
  )
}
