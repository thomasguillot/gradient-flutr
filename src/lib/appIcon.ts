/** App icon built from the current palette: a full-bleed rounded square
 *  (22.5% radius) filled with a diagonal gradient, light top-right → dark
 *  bottom-left, stops taken from the gradient's node colours. No glyph —
 *  the icon is literally the colour gradient. */

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

/** Pick up to 4 gradient stops from the palette, lightest first so the
 *  icon keeps its light-top-right → dark-bottom-left construction. */
export function iconStops(colors: string[]): string[] {
  const sorted = [...colors].sort((a, b) => luminance(b) - luminance(a))
  if (sorted.length === 1) return [sorted[0], sorted[0]]
  if (sorted.length <= 4) return sorted
  return [0, 1 / 3, 2 / 3, 1].map((t) => sorted[Math.round(t * (sorted.length - 1))])
}

export function appIconSvg(colors: string[]): string {
  const stops = iconStops(colors)
  const stopTags = stops
    .map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`)
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" fill="none">' +
    '<defs><linearGradient id="bg" x1="1024" y1="0" x2="0" y2="1024" gradientUnits="userSpaceOnUse">' +
    stopTags +
    '</linearGradient></defs>' +
    '<rect width="1024" height="1024" rx="230.4" fill="url(#bg)"/>' +
    '</svg>'
  )
}

export function appIconDataUrl(colors: string[]): string {
  return `data:image/svg+xml,${encodeURIComponent(appIconSvg(colors))}`
}
