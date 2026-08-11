import { describe, expect, it } from 'vitest'
import { defaultState } from '@/store/types'
import { pointsAtPhase } from './motion'

describe('pointsAtPhase', () => {
  it('returns base positions when motion is disabled', () => {
    const s = defaultState()
    s.motion.enabled = false
    const pts = pointsAtPhase(s.nodes, s.motion, 0.37)
    expect(pts).toEqual(s.nodes.map((n) => ({ x: n.x, y: n.y })))
  })

  it('is a seamless loop: phase 0 === phase 1', () => {
    const s = defaultState()
    s.motion.enabled = true
    const a = pointsAtPhase(s.nodes, s.motion, 0)
    const b = pointsAtPhase(s.nodes, s.motion, 1)
    for (let i = 0; i < a.length; i++) {
      expect(a[i].x).toBeCloseTo(b[i].x, 10)
      expect(a[i].y).toBeCloseTo(b[i].y, 10)
    }
  })

  it('drift 0 keeps points at base', () => {
    const s = defaultState()
    s.motion.enabled = true
    s.motion.drift = 0
    const pts = pointsAtPhase(s.nodes, s.motion, 0.5)
    expect(pts).toEqual(s.nodes.map((n) => ({ x: n.x, y: n.y })))
  })

  it('pathShape +1 suppresses most horizontal travel', () => {
    const s = defaultState()
    s.motion.enabled = true
    s.motion.pathShape = 1
    const base = s.nodes.map((n) => ({ x: n.x, y: n.y }))
    const pts = pointsAtPhase(s.nodes, s.motion, 0.25)
    for (let i = 0; i < pts.length; i++) {
      const dx = Math.abs(pts[i].x - base[i].x)
      // ax = 1 - 0.9*max(0, s) = 0.1 → x travel is at most 10% of the unsuppressed max
      expect(dx).toBeLessThanOrEqual(0.22 * 0.1 * s.motion.drift + 1e-9)
    }
  })
})
