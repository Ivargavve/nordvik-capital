import { useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { BlotterEntry } from '../types/portfolio'

export function useTradeFeed(onTrade: (entry: BlotterEntry) => void) {
  const clientRef = useRef<Client | null>(null)

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      reconnectDelay: 3000,
      onConnect: () => {
        client.subscribe('/topic/trades', (message) => {
          const trade = JSON.parse(message.body) as BlotterEntry
          onTrade(trade)
        })
      },
    })

    client.activate()
    clientRef.current = client

    return () => { client.deactivate() }
  }, []) // intentionally omit onTrade — caller should memoize

  return clientRef
}
