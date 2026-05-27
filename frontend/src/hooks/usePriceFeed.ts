import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { PriceTick } from '../types/market'
import type { BlotterEntry } from '../types/portfolio'

export function usePriceFeed(
  onTick: (ticks: PriceTick[]) => void,
  onTrade?: (entry: BlotterEntry) => void,
) {
  const [connected, setConnected] = useState(false)
  const clientRef = useRef<Client | null>(null)

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true)
        client.subscribe('/topic/prices', (message) => {
          const ticks: PriceTick[] = JSON.parse(message.body)
          onTick(ticks)
        })
        client.subscribe('/topic/trades', (message) => {
          const trade = JSON.parse(message.body) as BlotterEntry
          onTrade?.(trade)
        })
      },
      onDisconnect: () => setConnected(false),
    })

    client.activate()
    clientRef.current = client

    return () => { client.deactivate() }
  }, []) // intentionally omit callbacks — callers must memoize

  return { connected }
}
