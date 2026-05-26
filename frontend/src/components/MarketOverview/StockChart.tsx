import { useEffect, useRef } from 'react'
import { createChart, ColorType, LineSeries, type IChartApi, type ISeriesApi, type LineData } from 'lightweight-charts'
import type { PriceHistoryPoint } from '../../types/market'

interface Props {
  ticker: string
  history: PriceHistoryPoint[]
  latestPrice: number | null
}

export function StockChart({ history, latestPrice }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Line'> | null>(null)
  const lastTimeRef = useRef<number>(0)

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      autoSize: true,
      attributionLogo: false,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#4a6080',
      },
      grid: {
        vertLines: { color: '#122035' },
        horzLines: { color: '#122035' },
      },
      crosshair: { mode: 1 },
      rightPriceScale: {
        borderColor: '#1e3358',
        textColor: '#4a6080',
      },
      timeScale: {
        borderColor: '#1e3358',
        timeVisible: false,
        visible: false,
      },
      handleScroll: false,
      handleScale: false,
    })

    const series = chart.addSeries(LineSeries, {
      color: '#00b361',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      crosshairMarkerBorderColor: '#00b361',
      crosshairMarkerBackgroundColor: '#070d1a',
    })

    chartRef.current = chart
    seriesRef.current = series

    return () => { chart.remove() }
  }, [])

  useEffect(() => {
    if (!seriesRef.current || history.length === 0) return

    // Deduplicate by timestamp (last price wins), then sort ascending
    const byTime = new Map<number, number>()
    for (const p of history) {
      const t = Math.floor(new Date(p.simulatedTimestamp).getTime() / 1000)
      byTime.set(t, p.price)
    }
    const data: LineData[] = Array.from(byTime.entries())
      .sort(([a], [b]) => a - b)
      .map(([time, value]) => ({ time: time as LineData['time'], value }))

    lastTimeRef.current = (data[data.length - 1]?.time as number) ?? 0
    seriesRef.current.setData(data)
    chartRef.current?.timeScale().fitContent()
  }, [history])

  useEffect(() => {
    if (!seriesRef.current || latestPrice === null) return

    // Advance by one step from the last known simulated timestamp
    lastTimeRef.current += 1
    seriesRef.current.update({
      time: lastTimeRef.current as LineData['time'],
      value: latestPrice,
    })
  }, [latestPrice])

  return <div ref={containerRef} className="w-full h-full" />
}
