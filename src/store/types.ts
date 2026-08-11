export type NodeShape = 'round' | 'diamond' | 'square'
export type ExportScale = 1 | 2 | 3 | 4

export interface GradientNode {
  x: number // 0..1, y-up (matches shader space)
  y: number
  color: string // #rrggbb lowercase
  shape: NodeShape
  width: number
  height: number
  rotation: number // degrees
  influence: number
  drift: number // per-node drift multiplier
  phase: number // orbit phase offset, radians
}

export interface GradientState {
  nodes: GradientNode[]
  blend: number
  edgeContrast: number
  mutedness: number
  flutes: { angle: number; count: number; depth: number; flatness: number }
  grain: { amount: number; size: number }
  motion: { enabled: boolean; drift: number; pathShape: number; loopSec: number }
  canvas: { presetId: string; width: number; height: number; scale: ExportScale }
}

export const SHAPE_EXPONENT: Record<NodeShape, number> = { round: 2, diamond: 1, square: 8 }
export const MIN_NODES = 2
export const MAX_NODES = 8

export const RANGES = {
  nodeX: { min: 0, max: 1 },
  nodeY: { min: 0, max: 1 },
  nodeWidth: { min: 0.2, max: 5 },
  nodeHeight: { min: 0.2, max: 5 },
  nodeRotation: { min: -90, max: 90 },
  nodeInfluence: { min: 0, max: 3 },
  nodeDrift: { min: 0, max: 2 },
  nodePhase: { min: 0, max: Math.PI * 2 },
  blend: { min: 0.2, max: 2 },
  edgeContrast: { min: 0, max: 1 },
  mutedness: { min: 0, max: 1 },
  fluteAngle: { min: 0, max: 180 },
  fluteCount: { min: 1, max: 120 },
  fluteDepth: { min: 0, max: 0.5 },
  fluteFlatness: { min: 0, max: 1 },
  grainAmount: { min: 0, max: 0.25 },
  grainSize: { min: 1, max: 8 },
  motionDrift: { min: 0, max: 1.5 },
  pathShape: { min: -1, max: 1 },
  loopSec: { min: 2, max: 30 },
  canvasSize: { min: 16, max: 8192 },
} as const

// Colors cycled by the "+ Add color" action
export const NODE_ADD_PALETTE = ['#a8d8c8', '#c9a8f0', '#f0a88a', '#4a6e8a', '#e8c8b8', '#5e4a8a']

function node(x: number, y: number, color: string, phase: number): GradientNode {
  return { x, y, color, shape: 'round', width: 1, height: 1, rotation: 0, influence: 1, drift: 1, phase }
}

export function defaultState(): GradientState {
  return {
    nodes: [
      node(0.14, 0.62, '#f2b8c6', 0),
      node(0.3, 0.3, '#8a3f6e', 1.7),
      node(0.55, 0.85, '#f5d491', 3.4),
      node(0.82, 0.45, '#1a1423', 5.1),
    ],
    blend: 0.4,
    edgeContrast: 0,
    mutedness: 0.28,
    flutes: { angle: 0, count: 23, depth: 0.06, flatness: 0.05 },
    grain: { amount: 0.06, size: 2 },
    motion: { enabled: false, drift: 0.45, pathShape: 0, loopSec: 8 },
    canvas: { presetId: 'landscape-16-9', width: 1920, height: 1080, scale: 2 },
  }
}
