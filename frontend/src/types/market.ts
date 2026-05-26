export type VolatilityTier = 'VERY_LOW' | 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH'
export type Sector =
  | 'TECHNOLOGY'
  | 'INFRASTRUCTURE'
  | 'UTILITIES'
  | 'HEALTHCARE'
  | 'COMMODITIES'
  | 'FINANCIAL'
  | 'PROPERTY'
  | 'CONSUMER'

export interface Stock {
  ticker: string
  name: string
  sector: Sector
  volatility: VolatilityTier
  startingPrice: number
  currentPrice: number
  updatedAt: string
}

export interface PriceTick {
  ticker: string
  price: number
  timestamp: string
}

export interface PriceHistoryPoint {
  ticker: string
  price: number
  simulatedTimestamp: string
}
