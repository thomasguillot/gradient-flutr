import { describe, expect, it } from 'vitest'
import { defaultState, MAX_NODES } from './types'
import { clampState } from './validate'

describe('clampState', () => {
  it('returns defaults for garbage input', () => {
    for (const garbage of [null, undefined, 42, 'hi', [], {}, { nodes: 'nope' }]) {
      expect(clampState(garbage)).toEqual(defaultState())
    }
  })

  it('passes a valid state through unchanged', () => {
    const s = defaultState()
    expect(clampState(s)).toEqual(s)
  })

  it('clamps out-of-range numbers', () => {
    const s = defaultState()
    s.blend = 99
    s.nodes[0].x = -3
    s.flutes.count = 0
    const c = clampState(s)
    expect(c.blend).toBe(2)
    expect(c.nodes[0].x).toBe(0)
    expect(c.flutes.count).toBe(1)
  })

  it('fixes invalid enums and colors', () => {
    const s = defaultState() as any
    s.nodes[0].shape = 'blob'
    s.nodes[0].color = 'red'
    s.canvas.scale = 7
    const c = clampState(s)
    expect(c.nodes[0].shape).toBe('round')
    expect(c.nodes[0].color).toMatch(/^#[0-9a-f]{6}$/)
    expect(c.canvas.scale).toBe(2)
  })

  it('clamps flute angle and falls back for non-numbers', () => {
    const s = defaultState() as any
    s.flutes.angle = 999
    expect(clampState(s).flutes.angle).toBe(180)
    s.flutes.angle = -5
    expect(clampState(s).flutes.angle).toBe(0)
    s.flutes.angle = 'diagonal'
    expect(clampState(s).flutes.angle).toBe(0)
  })

  it('downgrades unknown preset ids to custom, keeps known ones', () => {
    const s = defaultState() as any
    s.canvas.presetId = 'a4' // retired preset from an old share link
    expect(clampState(s).canvas.presetId).toBe('custom')
    s.canvas.presetId = 'iphone'
    expect(clampState(s).canvas.presetId).toBe('iphone')
    s.canvas.presetId = 'custom'
    expect(clampState(s).canvas.presetId).toBe('custom')
  })

  it('truncates to MAX_NODES and rejects fewer than MIN_NODES', () => {
    const s = defaultState()
    const many = { ...s, nodes: Array.from({ length: 12 }, () => s.nodes[0]) }
    expect(clampState(many).nodes).toHaveLength(MAX_NODES)
    const few = { ...s, nodes: [s.nodes[0]] }
    expect(clampState(few)).toEqual(defaultState())
  })
})
