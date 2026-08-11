import { motion } from 'motion/react'
import { useRef } from 'react'
import { useGradientStore } from '@/store/useGradientStore'

export function NodeHandles() {
  const nodes = useGradientStore((s) => s.gradient.nodes)
  const showHandles = useGradientStore((s) => s.showHandles)
  const setNodePosition = useGradientStore((s) => s.setNodePosition)
  const containerRef = useRef<HTMLDivElement>(null)

  if (!showHandles) return null

  const startDrag = (index: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current
    if (!container) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      const r = container.getBoundingClientRect()
      const x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width))
      const y = Math.min(1, Math.max(0, 1 - (ev.clientY - r.top) / r.height)) // y-up
      setNodePosition(index, x, y)
    }
    const up = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  // Arrow keys nudge the handle in store space (x right, y up), Shift for a larger
  // step; clamps to 0..1 like the pointer drag above.
  const onKeyDown = (index: number, x: number, y: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.05 : 0.01
    let dx = 0
    let dy = 0
    switch (e.key) {
      case 'ArrowLeft':
        dx = -step
        break
      case 'ArrowRight':
        dx = step
        break
      case 'ArrowUp':
        dy = step
        break
      case 'ArrowDown':
        dy = -step
        break
      default:
        return
    }
    e.preventDefault()
    setNodePosition(index, Math.min(1, Math.max(0, x + dx)), Math.min(1, Math.max(0, y + dy)))
  }

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0">
      {nodes.map((n, i) => (
        <motion.div
          key={i}
          className="pointer-events-auto absolute size-4 cursor-grab touch-none rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.5)] outline-none active:cursor-grabbing focus-visible:shadow-[0_0_0_2px_rgba(0,0,0,0.9),0_0_0_4px_rgba(255,255,255,0.95),0_2px_6px_rgba(0,0,0,0.5)]"
          style={{
            backgroundColor: n.color,
            left: `calc(${n.x * 100}% - 8px)`,
            top: `calc(${(1 - n.y) * 100}% - 8px)`,
          }}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 1.35 }}
          onPointerDown={startDrag(i)}
          tabIndex={0}
          role="button"
          aria-label={`Colour point ${i + 1} (${n.color})`}
          onKeyDown={onKeyDown(i, n.x, n.y)}
        />
      ))}
    </div>
  )
}
