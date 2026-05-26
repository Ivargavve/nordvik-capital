export type FundType = 'GROWTH' | 'INCOME' | 'BALANCED'
export type ComplianceStatus = 'OK' | 'WARNING' | 'BREACH'
export type TradeDirection = 'BUY' | 'SELL'
export type TradeStatus = 'PENDING' | 'SUBMITTED' | 'FILLED' | 'PARTIAL_FILL' | 'REJECTED' | 'CANCELLED'
export type OrderType = 'MARKET' | 'LIMIT' | 'INTERNAL_CROSS'
export type ActorType = 'PLAYER' | 'BOT'

export interface Fund {
  id: FundType
  name: string
  startingAum: number
  cash: number
  compliance: ComplianceStatus
}

export interface Position {
  fundId: FundType
  ticker: string
  quantity: number
  avgCost: number
}

export interface ComputedPosition extends Position {
  currentPrice: number
  currentValue: number
  pnl: number
  pnlPct: number
}

export interface ComputedFund extends Fund {
  nav: number
  equityValue: number
  pnl: number
  pnlPct: number
  cashPct: number
  equityPct: number
}

export interface BlotterEntry {
  id: string
  simTime: string
  ticker: string
  direction: TradeDirection
  quantity: number
  price: number
  actor: string
  actorType: ActorType
  status: TradeStatus
}

export interface TradeIntent {
  ticker: string
  direction: TradeDirection
}
