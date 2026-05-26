import { useEffect, useState } from 'react'

export type MarketPhase = 'PRE_MARKET' | 'OPEN' | 'CLOSING_SOON' | 'CLOSED' | 'RECONCILIATION'

export function useSimulatedClock() {
  const [minuteOfDay, setMinuteOfDay] = useState(8 * 60) // start at 08:00

  useEffect(() => {
    const id = setInterval(() => {
      setMinuteOfDay((m) => (m >= 17 * 60 + 30 ? 8 * 60 : m + 1))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const h = Math.floor(minuteOfDay / 60)
  const m = minuteOfDay % 60
  const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`

  let phase: MarketPhase
  if (minuteOfDay < 8 * 60) phase = 'PRE_MARKET'
  else if (minuteOfDay >= 17 * 60 && minuteOfDay < 17 * 60 + 30) phase = 'RECONCILIATION'
  else if (minuteOfDay >= 17 * 60) phase = 'CLOSED'
  else if (minuteOfDay >= 16 * 60) phase = 'CLOSING_SOON'
  else phase = 'OPEN'

  const isOpen = phase === 'OPEN' || phase === 'CLOSING_SOON'

  return { timeStr, phase, isOpen, minuteOfDay }
}
