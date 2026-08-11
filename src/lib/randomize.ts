import { clampChroma, formatHex } from 'culori'
import type { GradientNode, GradientState } from '@/store/types'

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function oklchHex(l: number, c: number, h: number): string {
  const clamped = clampChroma({ mode: 'oklch', l, c, h }, 'oklch')
  return formatHex(clamped) ?? '#808080'
}

// Analogous spread around a base hue + one accent + one deep anchor.
export function randomPalette(rng: () => number = Math.random): string[] {
  const count = 3 + Math.floor(rng() * 3) // 3..5
  const baseHue = rng() * 360
  const spread = 24 + rng() * 40
  const colors: string[] = []
  for (let i = 0; i < count - 1; i++) {
    const h = (baseHue + (i - (count - 2) / 2) * spread + 360) % 360
    const l = 0.55 + rng() * 0.32 // 0.55..0.87
    const c = 0.06 + rng() * 0.14 // 0.06..0.20
    colors.push(oklchHex(l, c, h))
  }
  // deep anchor color grounds the composition (like the reference default)
  const anchorHue = (baseHue + 180 * Math.round(rng())) % 360
  colors.push(oklchHex(0.16 + rng() * 0.12, 0.03 + rng() * 0.06, anchorHue))
  return colors
}

// Jittered-grid scatter: pick distinct cells of a 3x3 grid, jitter within
// each cell, so nodes never clump.
export function randomNodes(rng: () => number = Math.random): GradientNode[] {
  const palette = randomPalette(rng)
  const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  // Fisher-Yates shuffle
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[cells[i], cells[j]] = [cells[j], cells[i]]
  }
  return palette.map((color, i) => {
    const cell = cells[i]
    const cx = (cell % 3) / 3
    const cy = Math.floor(cell / 3) / 3
    return {
      x: Math.min(0.92, Math.max(0.08, cx + 0.08 + rng() * 0.17)),
      y: Math.min(0.92, Math.max(0.08, cy + 0.08 + rng() * 0.17)),
      color,
      shape: 'round' as const,
      width: 1,
      height: 1,
      rotation: 0,
      influence: 1,
      drift: 1,
      phase: rng() * Math.PI * 2,
    }
  })
}

// Everything-but-the-canvas randomisation: tasteful ranges for the field,
// flutes, and grain. Motion and canvas settings are deliberately preserved.
export type RandomStyle = Pick<GradientState, 'blend' | 'edgeContrast' | 'mutedness' | 'flutes' | 'grain'>

export function randomStyle(rng: () => number = Math.random): RandomStyle {
  const lerp = (min: number, max: number) => min + rng() * (max - min)
  return {
    blend: lerp(0.3, 0.65),
    edgeContrast: lerp(0, 0.45),
    mutedness: lerp(0, 0.4),
    flutes: {
      // snap to 5° so band angles feel deliberate, biased set incl. diagonals
      angle: Math.round(lerp(0, 36)) * 5,
      count: Math.round(lerp(12, 60)),
      depth: lerp(0.04, 0.16),
      flatness: lerp(0, 0.6),
    },
    grain: { amount: lerp(0.02, 0.12), size: 1 + Math.round(lerp(0, 4)) * 0.5 },
  }
}
