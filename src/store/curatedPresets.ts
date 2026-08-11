import type { GradientNode, GradientState } from './types'
import { defaultState } from './types'

export interface CuratedPreset {
  id: string
  name: string
  category: 'static' | 'motion'
  state: Omit<GradientState, 'canvas'>
}

interface CuratedLook {
  id: string
  name: string
  state: Omit<GradientState, 'canvas'>
  /** Motion character for this look's motion variant. */
  motion: GradientState['motion']
}

function base(): Omit<GradientState, 'canvas'> {
  const { canvas: _canvas, ...rest } = defaultState()
  return rest
}

function n(
  x: number,
  y: number,
  color: string,
  phase: number,
  extra: Partial<GradientNode> = {},
): GradientNode {
  return { x, y, color, shape: 'round', width: 1, height: 1, rotation: 0, influence: 1, drift: 1, phase, ...extra }
}

// One curated set of looks, shown twice: the Static tab applies them as-is
// (motion.enabled stays false via base()), the Motion tab applies the same
// look with its tuned motion character. Ordered as a warm-to-cool spectrum,
// bookended by the brand palette and the monochrome.
//
// The six vivid looks share the family recipe: a deep near-black anchor, one
// or two intensely saturated glow colors, low mutedness, steep edge contrast,
// pronounced diagonal ribbing (alternating 135/45 so lines mirror between
// adjacent tiles), with the anchor staged differently per look so the set
// doesn't converge on one composition.
const LOOKS: CuratedLook[] = [
  {
    id: 'classic',
    name: 'Classic',
    // The brand palette restaged with the vivid family recipe, so the
    // roster's opener carries the same energy as the rest of the set.
    state: {
      ...base(),
      nodes: [
        n(0.7, 0.3, '#f2b8c6', 0.5, { influence: 1.25 }),
        n(0.78, 0.16, '#f5d491', 3.1, { influence: 0.45 }),
        n(0.36, 0.68, '#8a3f6e', 2.3),
        n(0.1, 0.14, '#0d0812', 4.9, { width: 1.9, height: 1.9, influence: 1.1 }),
      ],
      blend: 0.35,
      edgeContrast: 0.38,
      mutedness: 0.03,
      flutes: { angle: 0, count: 32, depth: 0.15, flatness: 0.1 },
    },
    motion: { enabled: true, drift: 0.45, pathShape: 0.2, loopSec: 13 },
  },
  {
    id: 'inferno',
    name: 'Inferno',
    state: {
      ...base(),
      nodes: [
        n(0.32, 0.7, '#ff5722', 0.5, { influence: 1.3 }),
        n(0.6, 0.35, '#8f1a1a', 2.4),
        n(0.88, 0.12, '#08050a', 4.6, { width: 1.8, height: 1.8, influence: 1.1 }),
      ],
      blend: 0.4,
      edgeContrast: 0.35,
      mutedness: 0.05,
      flutes: { angle: 135, count: 34, depth: 0.14, flatness: 0.1 },
    },
    motion: { enabled: true, drift: 0.6, pathShape: -0.1, loopSec: 8 },
  },
  {
    id: 'solar',
    name: 'Solar',
    state: {
      ...base(),
      nodes: [
        n(0.5, 0.22, '#ffb300', 0.4, { influence: 1.25 }),
        n(0.3, 0.6, '#8f5308', 2.7, { influence: 0.9 }),
        n(0.75, 0.88, '#0a0703', 4.8, { width: 1.8, height: 1.8 }),
      ],
      blend: 0.42,
      edgeContrast: 0.3,
      mutedness: 0.05,
      flutes: { angle: 45, count: 30, depth: 0.13, flatness: 0.1 },
    },
    motion: { enabled: true, drift: 0.4, pathShape: 0.3, loopSec: 12 },
  },
  {
    id: 'acid',
    name: 'Acid',
    state: {
      ...base(),
      nodes: [
        n(0.75, 0.75, '#aef23c', 0.4, { influence: 1.2 }),
        n(0.45, 0.4, '#1f6b3a', 2.5),
        n(0.12, 0.45, '#060905', 4.7, { width: 1.8, height: 1.8 }),
      ],
      blend: 0.45,
      edgeContrast: 0.25,
      mutedness: 0.08,
      flutes: { angle: 135, count: 24, depth: 0.1, flatness: 0.15 },
    },
    motion: { enabled: true, drift: 0.8, pathShape: -0.2, loopSec: 7 },
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    state: {
      ...base(),
      nodes: [
        n(0.35, 0.3, '#00d9b8', 0.6, { influence: 1.2 }),
        n(0.7, 0.55, '#0f6b5c', 2.9, { influence: 0.9 }),
        n(0.85, 0.85, '#041008', 5.1, { width: 1.8, height: 1.8 }),
      ],
      blend: 0.42,
      edgeContrast: 0.3,
      mutedness: 0.05,
      flutes: { angle: 45, count: 26, depth: 0.12, flatness: 0.12 },
    },
    motion: { enabled: true, drift: 0.5, pathShape: -0.7, loopSec: 11 },
  },
  {
    id: 'voltage',
    name: 'Voltage',
    state: {
      ...base(),
      nodes: [
        n(0.5, 0.55, '#1e6bff', 0.3, { influence: 1.2 }),
        n(0.25, 0.2, '#00e5ff', 4.0, { influence: 0.7 }),
        n(0.8, 0.7, '#0a1a3d', 2.6),
        n(0.85, 0.15, '#050608', 5.4, { width: 1.8, height: 1.8 }),
      ],
      blend: 0.35,
      edgeContrast: 0.4,
      mutedness: 0.04,
      flutes: { angle: 135, count: 40, depth: 0.16, flatness: 0.08 },
    },
    motion: { enabled: true, drift: 0.9, pathShape: -0.15, loopSec: 6 },
  },
  {
    id: 'ultraviolet',
    name: 'Ultraviolet',
    state: {
      ...base(),
      nodes: [
        n(0.3, 0.45, '#8a2be2', 0.6, { influence: 1.2 }),
        n(0.68, 0.7, '#d6409f', 2.8, { influence: 0.8 }),
        n(0.55, 0.08, '#0a0612', 4.9, { width: 1.7, height: 1.7 }),
      ],
      blend: 0.42,
      edgeContrast: 0.3,
      mutedness: 0.06,
      flutes: { angle: 45, count: 28, depth: 0.12, flatness: 0.12 },
    },
    motion: { enabled: true, drift: 0.55, pathShape: 0.4, loopSec: 9 },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    state: {
      ...base(),
      nodes: [
        n(0.3, 0.65, '#d8d8de', 1.1),
        n(0.7, 0.3, '#8a8a96', 2.9),
        n(0.5, 0.85, '#3c3c46', 4.4, { width: 2, height: 0.8 }),
        n(0.85, 0.6, '#101014', 0.6),
      ],
      mutedness: 0.55,
      grain: { amount: 0.09, size: 2 },
      flutes: { angle: 90, count: 60, depth: 0.04, flatness: 0.5 },
    },
    motion: { enabled: true, drift: 0.3, pathShape: 0.6, loopSec: 16 },
  },
]

export const CURATED_PRESETS: CuratedPreset[] = [
  ...LOOKS.map((l): CuratedPreset => ({ id: l.id, name: l.name, category: 'static', state: l.state })),
  ...LOOKS.map((l): CuratedPreset => ({
    id: `${l.id}-motion`,
    name: l.name,
    category: 'motion',
    state: { ...l.state, motion: l.motion },
  })),
]
