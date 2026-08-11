import type { GradientNode, GradientState } from '@/store/types'

// Periodic point motion using integer harmonics of the loop phase, so the
// path closes exactly at phase 1 (seamless loop). Ported from the reference.
export function pointsAtPhase(
  nodes: GradientNode[],
  motion: GradientState['motion'],
  phase: number,
): Array<{ x: number; y: number }> {
  if (!motion.enabled) return nodes.map((n) => ({ x: n.x, y: n.y }))
  const a = motion.drift
  const s = motion.pathShape
  const ax = 1.0 - 0.9 * Math.max(0, s) // lean toward vertical shrinks X travel
  const ay = 1.0 - 0.9 * Math.max(0, -s) // lean toward horizontal shrinks Y travel
  const th = 2.0 * Math.PI * phase
  return nodes.map((n) => {
    const amt = a * n.drift
    const ox = (Math.sin(th + n.phase) * 0.16 + Math.sin(2.0 * th + n.phase * 1.7) * 0.06) * ax
    const oy = (Math.cos(th + n.phase * 1.3) * 0.16 + Math.cos(2.0 * th + n.phase * 0.9) * 0.06) * ay
    return { x: n.x + ox * amt, y: n.y + oy * amt }
  })
}
