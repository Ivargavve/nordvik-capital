export const PLAYER_NAME = 'Nordvik Capital'

export const MOCK_DAY = 1
export const MOCK_TOTAL_DAYS = 30
export const MOCK_SCORE = 127
export const MOCK_SCORE_LABEL = 'GOOD'
export const STARTING_AUM = 10_000_000
export const WIN_AUM      = 20_000_000

// Stocks locked until total AUM crosses threshold
// NTEK and BALT are always available (starting instruments)
export const UNLOCK_THRESHOLDS: Record<string, number> = {
  VKNG: 11_000_000,
  STLM: 11_000_000,
  FJRD: 13_000_000,
  HAVN: 13_000_000,
  POLR: 16_000_000,
  ARKT: 16_000_000,
}

// New funds unlock (with fresh investor capital injection) at these total AUM milestones
export const FUND_UNLOCK_AUM: Record<string, number> = {
  INCOME:   13_000_000,
  BALANCED: 16_000_000,
}
