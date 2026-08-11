import type { GradientState } from '@/store/types'

export interface CanvasPreset {
  id: string
  label: string
  family: 'device' | 'social' | 'format'
  width: number
  height: number
}

export const PRESET_FAMILIES = [
  { id: 'device', label: 'Device' },
  { id: 'social', label: 'Social' },
  { id: 'format', label: 'Format' },
] as const

export const CANVAS_PRESETS: CanvasPreset[] = [
  // Device (logical points; scale supplies retina pixels)
  { id: 'iphone', label: 'iPhone', family: 'device', width: 393, height: 852 },
  { id: 'iphone-pro-max', label: 'iPhone Pro Max', family: 'device', width: 440, height: 956 },
  { id: 'ipad-pro-13', label: 'iPad Pro 13"', family: 'device', width: 1032, height: 1376 },
  { id: 'macbook-air-13', label: 'MacBook Air 13"', family: 'device', width: 1280, height: 832 },
  { id: 'macbook-pro-14', label: 'MacBook Pro 14"', family: 'device', width: 1512, height: 982 },
  { id: 'macbook-pro-16', label: 'MacBook Pro 16"', family: 'device', width: 1728, height: 1117 },
  // Social — real platform sizes
  { id: 'instagram-post', label: 'Instagram Post', family: 'social', width: 1080, height: 1350 },
  { id: 'story-reel', label: 'Story / Reel', family: 'social', width: 1080, height: 1920 },
  { id: 'x-post', label: 'X Post', family: 'social', width: 1600, height: 900 },
  { id: 'youtube-thumbnail', label: 'YouTube Thumbnail', family: 'social', width: 1280, height: 720 },
  { id: 'og-image', label: 'Link Preview (OG)', family: 'social', width: 1200, height: 630 },
  // Format — generic shapes
  { id: 'landscape-16-9', label: 'Landscape 16:9', family: 'format', width: 1920, height: 1080 },
  { id: 'portrait-9-16', label: 'Portrait 9:16', family: 'format', width: 1080, height: 1920 },
  { id: 'square', label: 'Square', family: 'format', width: 1080, height: 1080 },
]

export function findCanvasPreset(id: string): CanvasPreset | undefined {
  return CANVAS_PRESETS.find((p) => p.id === id)
}

export function exportDims(canvas: GradientState['canvas']): { w: number; h: number } {
  return { w: canvas.width * canvas.scale, h: canvas.height * canvas.scale }
}

export function exportFilename(canvas: GradientState['canvas']): string {
  const { w, h } = exportDims(canvas)
  return `flutr_${canvas.presetId}_${canvas.scale}x_${w}x${h}.png`
}
