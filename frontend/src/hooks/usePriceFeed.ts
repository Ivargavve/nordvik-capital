import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { PriceTick } from '../types/market'

export function usePriceFeed(onTick: (ticks: PriceTick[]) => void) {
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
      },
      onDisconnect: () => setConnected(false),
    })

    client.activate()
    clientRef.current = client

    return () => { client.deactivate() }
  }, []) // intentionally omit onTick — caller should memoize if needed

  return { connected }
}
