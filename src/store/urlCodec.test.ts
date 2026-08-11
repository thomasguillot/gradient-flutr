import { describe, expect, it } from 'vitest'
import * as lz from 'lz-string'
import { defaultState } from './types'
import { decodeState, encodeState } from './urlCodec'

describe('urlCodec', () => {
  it('round-trips the default state', () => {
    const s = defaultState()
    expect(decodeState(encodeState(s))).toEqual(s)
  })

  it('round-trips a mutated state', () => {
    const s = defaultState()
    s.nodes[1].color = '#ff0055'
    s.flutes.angle = 45
    s.canvas = { presetId: 'custom', width: 640, height: 480, scale: 4 }
    expect(decodeState(encodeState(s))).toEqual(s)
  })

  it('produces URL-safe output', () => {
    expect(encodeState(defaultState())).toMatch(/^[A-Za-z0-9+\-$_]*$/)
  })

  it('returns null for garbage', () => {
    for (const g of ['', 'not-a-state', '%%%', 'AAAA']) {
      expect(decodeState(g)).toBeNull()
    }
  })

  it('clamps hostile-but-decodable payloads', () => {
    // hand-build an encoded payload with out-of-range values
    const hostile = { v: 2, ...defaultState(), blend: 9999 }
    const enc = lz.compressToEncodedURIComponent(JSON.stringify(hostile))
    expect(decodeState(enc)?.blend).toBe(2)
  })

  it('migrates a v1 payload (orientation) into v2 (angle)', () => {
    const v1Horizontal = {
      v: 1,
      ...defaultState(),
      flutes: { orientation: 'h', count: 30, depth: 0.1, flatness: 0.2 },
    }
    const encH = lz.compressToEncodedURIComponent(JSON.stringify(v1Horizontal))
    expect(decodeState(encH)?.flutes.angle).toBe(90)

    const v1Vertical = {
      v: 1,
      ...defaultState(),
      flutes: { orientation: 'v', count: 30, depth: 0.1, flatness: 0.2 },
    }
    const encV = lz.compressToEncodedURIComponent(JSON.stringify(v1Vertical))
    expect(decodeState(encV)?.flutes.angle).toBe(0)
  })
})
