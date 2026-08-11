import { describe, expect, it } from 'vitest'
import { appIconDataUrl, appIconSvg, iconStops } from './appIcon'

describe('iconStops', () => {
  it('orders stops lightest to darkest', () => {
    expect(iconStops(['#1a1423', '#f2b8c6', '#8a3f6e'])).toEqual([
      '#f2b8c6',
      '#8a3f6e',
      '#1a1423',
    ])
  })

  it('duplicates a single colour so the gradient stays valid', () => {
    expect(iconStops(['#8a3f6e'])).toEqual(['#8a3f6e', '#8a3f6e'])
  })

  it('samples down to 4 stops keeping the lightest and darkest', () => {
    const colors = ['#111111', '#333333', '#555555', '#777777', '#999999', '#eeeeee']
    const stops = iconStops(colors)
    expect(stops).toHaveLength(4)
    expect(stops[0]).toBe('#eeeeee')
    expect(stops[3]).toBe('#111111')
  })
})

describe('appIconSvg', () => {
  it('keeps the family construction and embeds the palette', () => {
    const svg = appIconSvg(['#f2b8c6', '#1a1423'])
    expect(svg).toContain('rx="230.4"')
    expect(svg).toContain('stop-color="#f2b8c6"')
    expect(svg).toContain('stop-color="#1a1423"')
    expect(svg).not.toContain('<path')
  })

  it('spreads stop offsets evenly from 0 to 1', () => {
    const svg = appIconSvg(['#f2b8c6', '#8a3f6e', '#1a1423'])
    expect(svg).toContain('offset="0"')
    expect(svg).toContain('offset="0.5"')
    expect(svg).toContain('offset="1"')
  })
})

describe('appIconDataUrl', () => {
  it('produces an encoded svg data url', () => {
    const url = appIconDataUrl(['#f2b8c6', '#1a1423'])
    expect(url.startsWith('data:image/svg+xml,')).toBe(true)
    expect(decodeURIComponent(url)).toContain('#f2b8c6')
  })
})
