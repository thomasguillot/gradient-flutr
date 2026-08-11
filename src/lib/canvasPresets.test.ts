import { describe, expect, it } from 'vitest'
import { CANVAS_PRESETS, exportDims, exportFilename, findCanvasPreset } from './canvasPresets'

describe('canvas presets', () => {
  it('contains the three families with sane dimensions', () => {
    const families = new Set(CANVAS_PRESETS.map((p) => p.family))
    expect(families).toEqual(new Set(['device', 'social', 'format']))
    for (const p of CANVAS_PRESETS) {
      expect(p.width).toBeGreaterThanOrEqual(16)
      expect(p.height).toBeGreaterThanOrEqual(16)
      expect(p.id).toMatch(/^[a-z0-9-]+$/)
    }
  })

  it('has unique ids and finds by id', () => {
    const ids = CANVAS_PRESETS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(findCanvasPreset('iphone')?.width).toBe(393)
    expect(findCanvasPreset('nope')).toBeUndefined()
  })

  it('computes export dimensions', () => {
    expect(exportDims({ presetId: 'iphone', width: 393, height: 852, scale: 3 })).toEqual({ w: 1179, h: 2556 })
  })

  it('builds the export filename', () => {
    expect(exportFilename({ presetId: 'iphone', width: 393, height: 852, scale: 2 })).toBe(
      'flutr_iphone_2x_786x1704.png',
    )
    expect(exportFilename({ presetId: 'custom', width: 100, height: 50, scale: 1 })).toBe(
      'flutr_custom_1x_100x50.png',
    )
  })
})
