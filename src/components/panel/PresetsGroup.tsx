import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { FlutedRenderer } from '@/renderer/FlutedRenderer'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CURATED_PRESETS } from '@/store/curatedPresets'
import { useGradientStore } from '@/store/useGradientStore'

type Category = 'static' | 'motion'

// Max box (CSS px) each thumbnail is fit into, preserving the current canvas aspect ratio.
const MAX_W = 148
const MAX_H = 110
const THUMB_DEBOUNCE_MS = 200

/** Fit a width/height ratio inside the MAX_W x MAX_H box (CSS px, before the 2x render scale). */
function fitThumbSize(ratio: number): { w: number; h: number } {
  const w = Math.min(MAX_W, MAX_H * ratio)
  const h = w / ratio
  return { w: Math.round(w), h: Math.round(h) }
}

function renderThumbnails(w: number, h: number): Record<string, string> {
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const out: Record<string, string> = {}
  try {
    const renderer = new FlutedRenderer(canvas)
    const cv = { presetId: 'thumb', width: w, height: h, scale: 1 as const }
    for (const p of CURATED_PRESETS) {
      renderer.drawAt({ ...p.state, canvas: cv }, 0)
      out[p.id] = canvas.toDataURL('image/png')
    }
    renderer.dispose()
  } catch {
    /* thumbnails are decorative; fail silently */
  }
  return out
}

export function PresetsGroup() {
  const canvasWidth = useGradientStore((s) => s.gradient.canvas.width)
  const canvasHeight = useGradientStore((s) => s.gradient.canvas.height)
  const ratio = useMemo(
    () => Math.round((canvasWidth / canvasHeight) * 1000) / 1000,
    [canvasWidth, canvasHeight],
  )

  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const [thumbSize, setThumbSize] = useState(() => fitThumbSize(ratio))
  const [category, setCategory] = useState<Category>('static')
  const setGradient = useGradientStore((s) => s.setGradient)

  // Re-render all thumbnails (once, for every preset) whenever the canvas aspect ratio
  // changes, debounced so rapid preset/W/H edits don't thrash GL. Category switching below
  // only filters the already-rendered set — no GL work happens on tab switch.
  useEffect(() => {
    const id = setTimeout(() => {
      const size = fitThumbSize(ratio)
      setThumbSize(size)
      setThumbs(renderThumbnails(size.w, size.h))
    }, THUMB_DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [ratio])

  const apply = (id: string) => {
    const preset = CURATED_PRESETS.find((p) => p.id === id)
    if (!preset) return
    const current = useGradientStore.getState().gradient
    setGradient({ ...preset.state, canvas: current.canvas }) // never touches canvas size
  }

  const visible = CURATED_PRESETS.filter((p) => p.category === category)

  return (
    <div className="space-y-2">
      <ToggleGroup
        size="sm"
        variant="outline"
        spacing={0}
        className="w-full"
        value={[category]}
        onValueChange={(v) => {
          const next = v[0]
          if (next === 'static' || next === 'motion') setCategory(next)
        }}
      >
        <ToggleGroupItem value="static" className="flex-1 text-xs">Static</ToggleGroupItem>
        <ToggleGroupItem value="motion" className="flex-1 text-xs">Motion</ToggleGroupItem>
      </ToggleGroup>
      <div className="grid grid-cols-2 gap-2">
        {visible.map((p) => (
          <motion.button
            key={p.id}
            whileTap={{ scale: 0.97 }}
            className="group flex flex-col items-center gap-1 outline-none"
            onClick={() => apply(p.id)}
          >
            <div
              className="relative max-w-full overflow-hidden rounded-md bg-muted"
              style={{ width: thumbSize.w, aspectRatio: `${thumbSize.w} / ${thumbSize.h}` }}
            >
              {thumbs[p.id] && (
                <img
                  src={thumbs[p.id]}
                  alt={`${p.name} preset`}
                  width={thumbSize.w}
                  height={thumbSize.h}
                  className="size-full object-cover transition-[filter] group-hover:brightness-110"
                />
              )}
              {/* Border lives on an overlay so it paints above the thumbnail. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[inherit] border border-foreground/10 transition-[color,box-shadow] group-hover:border-ring group-hover:ring-1 group-hover:ring-inset group-hover:ring-ring group-focus-visible:border-ring group-focus-visible:ring-1 group-focus-visible:ring-inset group-focus-visible:ring-ring"
              />
            </div>
            <span className="text-[11px] text-muted-foreground transition-colors group-hover:text-foreground">
              {p.name}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
