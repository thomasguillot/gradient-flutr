import { describe, expect, it } from 'vitest'
import { mulberry32, randomNodes, randomPalette, randomStyle } from './randomize'

describe('randomize', () => {
  it('mulberry32 is deterministic', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('palette has 3-5 valid hex colors', () => {
    for (let seed = 0; seed < 25; seed++) {
      const pal = randomPalette(mulberry32(seed))
      expect(pal.length).toBeGreaterThanOrEqual(3)
      expect(pal.length).toBeLessThanOrEqual(5)
      for (const c of pal) expect(c).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('nodes are in range with scattered positions', () => {
    for (let seed = 0; seed < 25; seed++) {
      const nodes = randomNodes(mulberry32(seed))
      expect(nodes.length).toBeGreaterThanOrEqual(3)
      expect(nodes.length).toBeLessThanOrEqual(5)
      for (const n of nodes) {
        expect(n.x).toBeGreaterThanOrEqual(0.08)
        expect(n.x).toBeLessThanOrEqual(0.92)
        expect(n.y).toBeGreaterThanOrEqual(0.08)
        expect(n.y).toBeLessThanOrEqual(0.92)
        expect(n.phase).toBeGreaterThanOrEqual(0)
        expect(n.phase).toBeLessThanOrEqual(Math.PI * 2)
        expect(n.shape).toBe('round')
      }
      // no two nodes closer than 0.12 (jittered grid guarantees spread)
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y)
          expect(d).toBeGreaterThan(0.12)
        }
    }
  })

  it('randomStyle stays inside RANGES for every field', () => {
    for (let seed = 0; seed < 50; seed++) {
      const st = randomStyle(mulberry32(seed))
      expect(st.blend).toBeGreaterThanOrEqual(0.3)
      expect(st.blend).toBeLessThanOrEqual(0.65)
      expect(st.edgeContrast).toBeLessThanOrEqual(0.45)
      expect(st.mutedness).toBeLessThanOrEqual(0.4)
      expect(st.flutes.angle).toBeGreaterThanOrEqual(0)
      expect(st.flutes.angle).toBeLessThanOrEqual(180)
      expect(st.flutes.angle % 5).toBe(0)
      expect(st.flutes.count).toBeGreaterThanOrEqual(12)
      expect(st.flutes.count).toBeLessThanOrEqual(60)
      expect(st.flutes.depth).toBeLessThanOrEqual(0.16)
      expect(st.flutes.flatness).toBeLessThanOrEqual(0.6)
      expect(st.grain.amount).toBeLessThanOrEqual(0.12)
      expect(st.grain.size).toBeGreaterThanOrEqual(1)
      expect(st.grain.size).toBeLessThanOrEqual(3)
    }
  })
})
