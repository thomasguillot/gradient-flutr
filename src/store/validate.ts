import { findCanvasPreset } from '@/lib/canvasPresets'
import type { ExportScale, GradientNode, GradientState, NodeShape } from './types'
import { defaultState, MAX_NODES, MIN_NODES, RANGES } from './types'

const HEX_RE = /^#[0-9a-f]{6}$/

function num(v: unknown, fallback: number, r: { min: number; max: number }): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback
  return Math.min(r.max, Math.max(r.min, n))
}

function color(v: unknown, fallback: string): string {
  return typeof v === 'string' && HEX_RE.test(v.toLowerCase()) ? v.toLowerCase() : fallback
}

function oneOf<T extends string | number>(v: unknown, options: readonly T[], fallback: T): T {
  return options.includes(v as T) ? (v as T) : fallback
}

function clampNode(raw: unknown, fallback: GradientNode): GradientNode {
  if (typeof raw !== 'object' || raw === null) return { ...fallback }
  const r = raw as Record<string, unknown>
  return {
    x: num(r.x, fallback.x, RANGES.nodeX),
    y: num(r.y, fallback.y, RANGES.nodeY),
    color: color(r.color, fallback.color),
    shape: oneOf<NodeShape>(r.shape as NodeShape, ['round', 'diamond', 'square'], 'round'),
    width: num(r.width, fallback.width, RANGES.nodeWidth),
    height: num(r.height, fallback.height, RANGES.nodeHeight),
    rotation: num(r.rotation, fallback.rotation, RANGES.nodeRotation),
    influence: num(r.influence, fallback.influence, RANGES.nodeInfluence),
    drift: num(r.drift, fallback.drift, RANGES.nodeDrift),
    phase: num(r.phase, fallback.phase, RANGES.nodePhase),
  }
}

function normalisePresetId(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback
  // Old share links may carry retired preset ids; their dimensions are stored
  // explicitly, so downgrade gracefully to 'custom' rather than showing a raw id.
  return v === 'custom' || findCanvasPreset(v) ? v : 'custom'
}

export function clampState(raw: unknown): GradientState {
  const d = defaultState()
  if (typeof raw !== 'object' || raw === null) return d
  const r = raw as Record<string, any>
  if (!Array.isArray(r.nodes) || r.nodes.length < MIN_NODES) return d

  const fallbackNode = d.nodes[0]
  return {
    nodes: r.nodes.slice(0, MAX_NODES).map((n: unknown, i: number) => clampNode(n, d.nodes[i] ?? fallbackNode)),
    blend: num(r.blend, d.blend, RANGES.blend),
    edgeContrast: num(r.edgeContrast, d.edgeContrast, RANGES.edgeContrast),
    mutedness: num(r.mutedness, d.mutedness, RANGES.mutedness),
    flutes: {
      angle: num(r.flutes?.angle, d.flutes.angle, RANGES.fluteAngle),
      count: Math.round(num(r.flutes?.count, d.flutes.count, RANGES.fluteCount)),
      depth: num(r.flutes?.depth, d.flutes.depth, RANGES.fluteDepth),
      flatness: num(r.flutes?.flatness, d.flutes.flatness, RANGES.fluteFlatness),
    },
    grain: {
      amount: num(r.grain?.amount, d.grain.amount, RANGES.grainAmount),
      size: num(r.grain?.size, d.grain.size, RANGES.grainSize),
    },
    motion: {
      enabled: typeof r.motion?.enabled === 'boolean' ? r.motion.enabled : d.motion.enabled,
      drift: num(r.motion?.drift, d.motion.drift, RANGES.motionDrift),
      pathShape: num(r.motion?.pathShape, d.motion.pathShape, RANGES.pathShape),
      loopSec: num(r.motion?.loopSec, d.motion.loopSec, RANGES.loopSec),
    },
    canvas: {
      presetId: normalisePresetId(r.canvas?.presetId, d.canvas.presetId),
      width: Math.round(num(r.canvas?.width, d.canvas.width, RANGES.canvasSize)),
      height: Math.round(num(r.canvas?.height, d.canvas.height, RANGES.canvasSize)),
      scale: oneOf<ExportScale>(r.canvas?.scale, [1, 2, 3, 4], d.canvas.scale),
    },
  }
}
