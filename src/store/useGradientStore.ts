import { create } from 'zustand'
import { findCanvasPreset } from '@/lib/canvasPresets'
import { randomNodes, randomStyle } from '@/lib/randomize'
import type { GradientNode, GradientState } from './types'
import { defaultState, MAX_NODES, MIN_NODES, NODE_ADD_PALETTE } from './types'
import { clampState } from './validate'

interface StoreState {
  gradient: GradientState
  showHandles: boolean
  panelOpen: boolean
  videoFps: 24 | 30 | 60
  setGradient(g: GradientState): void
  patch(p: Partial<GradientState>): void
  patchNode(i: number, p: Partial<GradientNode>): void
  setNodePosition(i: number, x: number, y: number): void
  addNode(): void
  duplicateNode(i: number): void
  removeNode(i: number): void
  randomize(): void
  randomizeMotionPhases(): void
  applyCanvasPreset(id: string): void
  setShowHandles(v: boolean): void
  setPanelOpen(v: boolean): void
  setVideoFps(fps: 24 | 30 | 60): void
}

export const useGradientStore = create<StoreState>((set, get) => ({
  gradient: defaultState(),
  showHandles: true,
  panelOpen: true,
  videoFps: 30,

  setGradient: (g) => set({ gradient: clampState(g) }),

  patch: (p) => set({ gradient: clampState({ ...get().gradient, ...p }) }),

  patchNode: (i, p) => {
    const g = get().gradient
    if (i < 0 || i >= g.nodes.length) return
    const nodes = g.nodes.map((n, idx) => (idx === i ? { ...n, ...p } : n))
    set({ gradient: clampState({ ...g, nodes }) })
  },

  setNodePosition: (i, x, y) => get().patchNode(i, { x, y }),

  addNode: () => {
    const g = get().gradient
    if (g.nodes.length >= MAX_NODES) return
    const node: GradientNode = {
      x: 0.15 + Math.random() * 0.7,
      y: 0.15 + Math.random() * 0.7,
      color: NODE_ADD_PALETTE[g.nodes.length % NODE_ADD_PALETTE.length],
      shape: 'round',
      width: 1,
      height: 1,
      rotation: 0,
      influence: 1,
      drift: 1,
      phase: Math.random() * Math.PI * 2,
    }
    set({ gradient: clampState({ ...g, nodes: [...g.nodes, node] }) })
  },

  duplicateNode: (i) => {
    const g = get().gradient
    if (i < 0 || i >= g.nodes.length) return
    if (g.nodes.length >= MAX_NODES) return
    const src = g.nodes[i]
    const copy: GradientNode = { ...src, x: src.x + 0.06, y: src.y - 0.06, phase: Math.random() * Math.PI * 2 }
    const nodes = [...g.nodes.slice(0, i + 1), copy, ...g.nodes.slice(i + 1)]
    set({ gradient: clampState({ ...g, nodes }) })
  },

  removeNode: (i) => {
    const g = get().gradient
    if (g.nodes.length <= MIN_NODES) return
    set({ gradient: clampState({ ...g, nodes: g.nodes.filter((_, idx) => idx !== i) }) })
  },

  randomize: () => {
    const g = get().gradient
    // Full-look randomise: nodes + field/flute/grain style. Canvas and motion
    // settings are the user's setup — never touched.
    set({ gradient: clampState({ ...g, ...randomStyle(), nodes: randomNodes() }) })
  },

  randomizeMotionPhases: () => {
    const g = get().gradient
    const nodes = g.nodes.map((n) => ({ ...n, phase: Math.random() * Math.PI * 2 }))
    set({ gradient: clampState({ ...g, nodes }) })
  },

  applyCanvasPreset: (id) => {
    const g = get().gradient
    const preset = findCanvasPreset(id)
    const canvas = preset
      ? { ...g.canvas, presetId: preset.id, width: preset.width, height: preset.height }
      : { ...g.canvas, presetId: 'custom' }
    set({ gradient: clampState({ ...g, canvas }) })
  },

  setShowHandles: (v) => set({ showHandles: v }),
  setPanelOpen: (v) => set({ panelOpen: v }),

  setVideoFps: (fps) => set({ videoFps: fps }),
}))
