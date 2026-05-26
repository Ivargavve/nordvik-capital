import type { BlotterEntry, Fund, Position } from '../types/portfolio'

export const MOCK_FUNDS: Fund[] = [
  {
    id: 'GROWTH',
    name: 'Growth Fund',
    startingAum: 20_000_000,
    cash: 3_850_000,
    compliance: 'WARNING',
  },
  {
    id: 'INCOME',
    name: 'Income Fund',
    startingAum: 15_000_000,
    cash: 8_100_000,
    compliance: 'OK',
  },
  {
    id: 'BALANCED',
    name: 'Balanced Fund',
    startingAum: 12_000_000,
    cash: 7_800_000,
    compliance: 'OK',
  },
]

// Positions sized to keep each fund near its starting AUM at seed prices
export const MOCK_POSITIONS: Position[] = [
  // Growth Fund — min 70% equity, no FJRD/HAVN
  { fundId: 'GROWTH', ticker: 'NTEK', quantity: 20_000, avgCost: 140.00 },
  { fundId: 'GROWTH', ticker: 'POLR', quantity: 14_000, avgCost: 200.00 },
  { fundId: 'GROWTH', ticker: 'BALT', quantity: 24_000, avgCost: 116.00 },
  { fundId: 'GROWTH', ticker: 'ARKT', quantity: 35_000, avgCost: 65.00 },
  { fundId: 'GROWTH', ticker: 'STLM', quantity: 44_000, avgCost: 52.00 },
  { fundId: 'GROWTH', ticker: 'VKNG', quantity: 27_000, avgCost: 88.00 },

  // Income Fund — max 40% equity, min 20% low-vol, no ARKT
  { fundId: 'INCOME', ticker: 'FJRD', quantity: 30_000, avgCost: 44.80 },
  { fundId: 'INCOME', ticker: 'VKNG', quantity: 20_000, avgCost: 88.50 },
  { fundId: 'INCOME', ticker: 'HAVN', quantity: 8_000,  avgCost: 308.00 },
  { fundId: 'INCOME', ticker: 'BALT', quantity: 10_000, avgCost: 116.00 },
  { fundId: 'INCOME', ticker: 'STLM', quantity: 5_000,  avgCost: 53.00 },

  // Balanced Fund — 40–70% equity
  { fundId: 'BALANCED', ticker: 'NTEK', quantity: 5_000,  avgCost: 141.00 },
  { fundId: 'BALANCED', ticker: 'VKNG', quantity: 10_000, avgCost: 89.00 },
  { fundId: 'BALANCED', ticker: 'HAVN', quantity: 3_000,  avgCost: 310.00 },
  { fundId: 'BALANCED', ticker: 'BALT', quantity: 8_000,  avgCost: 117.00 },
  { fundId: 'BALANCED', ticker: 'STLM', quantity: 10_000, avgCost: 54.00 },
  { fundId: 'BALANCED', ticker: 'FJRD', quantity: 5_000,  avgCost: 45.10 },
]

export const MOCK_BLOTTER: BlotterEntry[] = [
  { id: 'b1', simTime: '08:03', ticker: 'NTEK', direction: 'BUY',  quantity: 2_000, price: 142.80, actor: 'Apex Momentum Fund',    actorType: 'BOT', status: 'FILLED' },
  { id: 'b2', simTime: '08:07', ticker: 'ARKT', direction: 'SELL', quantity: 500,   price: 67.20,  actor: 'Fjord Value Partners',   actorType: 'BOT', status: 'FILLED' },
  { id: 'b3', simTime: '08:12', ticker: 'POLR', direction: 'BUY',  quantity: 300,   price: 204.50, actor: 'Retail Flow',             actorType: 'BOT', status: 'FILLED' },
  { id: 'b4', simTime: '08:15', ticker: 'BALT', direction: 'SELL', quantity: 800,   price: 118.90, actor: 'Northgate Arb Desk',      actorType: 'BOT', status: 'FILLED' },
  { id: 'b5', simTime: '08:21', ticker: 'STLM', direction: 'BUY',  quantity: 1_500, price: 54.10,  actor: 'Retail Flow',             actorType: 'BOT', status: 'FILLED' },
  { id: 'b6', simTime: '08:28', ticker: 'VKNG', direction: 'BUY',  quantity: 600,   price: 89.40,  actor: 'Fjord Value Partners',   actorType: 'BOT', status: 'FILLED' },
  { id: 'b7', simTime: '08:33', ticker: 'HAVN', direction: 'SELL', quantity: 100,   price: 311.20, actor: 'Apex Momentum Fund',    actorType: 'BOT', status: 'FILLED' },
  { id: 'b8', simTime: '08:39', ticker: 'NTEK', direction: 'BUY',  quantity: 1_200, price: 143.10, actor: 'Apex Momentum Fund',    actorType: 'BOT', status: 'FILLED' },
]

export const PLAYER_NAME = 'Nordvik Capital'

export const MOCK_DAY = 1
export const MOCK_TOTAL_DAYS = 30
export const MOCK_SCORE = 127
export const MOCK_SCORE_LABEL = 'GOOD'
export const STARTING_AUM = 47_000_000

// Stocks locked until AUM threshold is reached
export const UNLOCK_THRESHOLDS: Record<string, number> = {
  POLR: 49_000_000,
  ARKT: 50_500_000,
  HAVN: 53_000_000,
}
