import { beforeEach, describe, expect, it } from 'vitest'
import { defaultState, MAX_NODES, MIN_NODES } from './types'
import { useGradientStore } from './useGradientStore'

describe('useGradientStore', () => {
  beforeEach(() => {
    useGradientStore.getState().setGradient(defaultState())
  })

  it('patch clamps values', () => {
    useGradientStore.getState().patch({ blend: 999 })
    expect(useGradientStore.getState().gradient.blend).toBe(2)
  })

  it('patchNode updates a single node', () => {
    useGradientStore.getState().patchNode(1, { color: '#ff0055', width: 2 })
    const n = useGradientStore.getState().gradient.nodes[1]
    expect(n.color).toBe('#ff0055')
    expect(n.width).toBe(2)
  })

  it('addNode/removeNode respect bounds', () => {
    const s = useGradientStore.getState()
    while (useGradientStore.getState().gradient.nodes.length < MAX_NODES) s.addNode()
    s.addNode()
    expect(useGradientStore.getState().gradient.nodes.length).toBe(MAX_NODES)
    while (useGradientStore.getState().gradient.nodes.length > MIN_NODES) s.removeNode(0)
    s.removeNode(0)
    expect(useGradientStore.getState().gradient.nodes.length).toBe(MIN_NODES)
  })

  it('duplicateNode inserts a copy at i+1 with an offset position and a fresh phase', () => {
    const s = useGradientStore.getState()
    const before = s.gradient.nodes
    const src = before[1]
    s.duplicateNode(1)
    const after = useGradientStore.getState().gradient.nodes
    expect(after.length).toBe(before.length + 1)
    const copy = after[2]
    expect(copy.color).toBe(src.color)
    expect(copy.shape).toBe(src.shape)
    expect(copy.width).toBe(src.width)
    expect(copy.height).toBe(src.height)
    expect(copy.rotation).toBe(src.rotation)
    expect(copy.influence).toBe(src.influence)
    expect(copy.drift).toBe(src.drift)
    expect(copy.x).toBeCloseTo(src.x + 0.06, 5)
    expect(copy.y).toBeCloseTo(src.y - 0.06, 5)
    expect(copy.phase).not.toBe(src.phase) // fresh random phase, not a straight copy
    // the rest of the list is untouched, just shifted
    expect(after[1]).toEqual(src)
    expect(after[3]).toEqual(before[2])
  })

  it('duplicateNode respects MAX_NODES', () => {
    const s = useGradientStore.getState()
    while (useGradientStore.getState().gradient.nodes.length < MAX_NODES) s.addNode()
    expect(useGradientStore.getState().gradient.nodes.length).toBe(MAX_NODES)
    s.duplicateNode(0)
    expect(useGradientStore.getState().gradient.nodes.length).toBe(MAX_NODES)
  })

  it('randomize produces a valid different node set', () => {
    const before = useGradientStore.getState().gradient.nodes
    useGradientStore.getState().randomize()
    const after = useGradientStore.getState().gradient.nodes
    expect(after).not.toEqual(before)
    expect(after.length).toBeGreaterThanOrEqual(3)
    expect(after.length).toBeLessThanOrEqual(5)
  })

  it('applyCanvasPreset sets dimensions; custom keeps them', () => {
    const s = useGradientStore.getState()
    s.applyCanvasPreset('square')
    expect(useGradientStore.getState().gradient.canvas).toMatchObject({
      presetId: 'square', width: 1080, height: 1080,
    })
    s.applyCanvasPreset('custom')
    expect(useGradientStore.getState().gradient.canvas).toMatchObject({
      presetId: 'custom', width: 1080, height: 1080,
    })
  })
})
