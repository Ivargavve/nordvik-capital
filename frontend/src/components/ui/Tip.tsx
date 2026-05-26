import { useState, useRef, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  text: string
  children: React.ReactNode
  delay?: number
}

export function Tip({ text, children, delay = 350 }: Props) {
  const [show, setShow] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const captured = useRef({ x: 0, y: 0 })

  function enter(e: React.MouseEvent) {
    captured.current = { x: e.clientX, y: e.clientY }
    timer.current = setTimeout(() => {
      setCoords(captured.current)
      setShow(true)
    }, delay)
  }

  function leave() {
    if (timer.current) clearTimeout(timer.current)
    setShow(false)
  }

  return (
    <span onMouseEnter={enter} onMouseLeave={leave} style={{ display: 'contents' }}>
      {children}
      {show && createPortal(
        <TooltipBox text={text} coords={coords} />,
        document.body
      )}
    </span>
  )
}

const MARGIN = 8

function TooltipBox({ text, coords }: { text: string; coords: { x: number; y: number } }) {
  const ref = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState<number | null>(null)

  const above = coords.y > 160
  const top = above ? coords.y - 12 : coords.y + 20
  const yTransform = above ? 'translateY(-100%)' : 'translateY(0)'

  useLayoutEffect(() => {
    if (ref.current) {
      const { width } = ref.current.getBoundingClientRect()
      const ideal = coords.x - width / 2
      const clamped = Math.min(
        Math.max(ideal, MARGIN),
        window.innerWidth - width - MARGIN
      )
      setLeft(clamped)
    }
  }, [coords.x])

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        // Start hidden and centered until we've measured; snap into place before first paint
        left: left ?? coords.x,
        top,
        transform: left !== null ? yTransform : `translate(-50%, ${above ? '-100%' : '0'})`,
        visibility: left !== null ? 'visible' : 'hidden',
        zIndex: 9999,
        maxWidth: 260,
        padding: '7px 11px',
        borderRadius: 6,
        backgroundColor: '#0a1628',
        border: '1px solid #1e3358',
        color: '#cfe3f4',
        fontSize: 11,
        fontFamily: 'var(--font-mono)',
        lineHeight: 1.6,
        pointerEvents: 'none',
        whiteSpace: 'pre-wrap',
        boxShadow: '0 4px 20px rgba(0,0,0,0.7)',
      }}
    >
      {text}
    </div>
  )
}
