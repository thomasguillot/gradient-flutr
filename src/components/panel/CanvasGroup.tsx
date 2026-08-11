import { useEffect, useId, useState } from 'react'
import { ArrowLeftRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { CANVAS_PRESETS, PRESET_FAMILIES } from '@/lib/canvasPresets'
import { videoExportPlan } from '@/lib/exportMp4'
import { maxCanvasSize } from '@/lib/gpuLimits'
import { RANGES } from '@/store/types'
import type { ExportScale } from '@/store/types'
import { useGradientStore } from '@/store/useGradientStore'

const SCALES = [1, 2, 3, 4] as const
const VIDEO_FPS_OPTIONS = [24, 30, 60] as const

// base-ui's Select.Value resolves the trigger label via `items` on Select.Root
// (see src/components/ui/select.tsx) rather than from SelectItem children.
const SIZE_PRESET_ITEMS = [
  ...CANVAS_PRESETS.map((p) => ({ value: p.id, label: `${p.label} · ${p.width}×${p.height}` })),
  { value: 'custom', label: 'Custom' },
]

const VIDEO_FPS_ITEMS = VIDEO_FPS_OPTIONS.map((v) => ({ value: `${v}`, label: `${v} fps` }))

export function CanvasGroup() {
  const canvas = useGradientStore((s) => s.gradient.canvas)
  const loopSec = useGradientStore((s) => s.gradient.motion.loopSec)
  const motionEnabled = useGradientStore((s) => s.gradient.motion.enabled)
  const videoFps = useGradientStore((s) => s.videoFps)
  const { patch, applyCanvasPreset, setVideoFps } = useGradientStore.getState()
  const limit = maxCanvasSize()
  const setCanvas = (p: Partial<typeof canvas>) => patch({ canvas: { ...canvas, ...p } })
  const videoPlan = videoExportPlan(canvas, loopSec, videoFps)

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-normal">Size Preset</Label>
        <Select value={canvas.presetId} onValueChange={(v) => v && applyCanvasPreset(v)} items={SIZE_PRESET_ITEMS}>
          <SelectTrigger size="sm" className="w-full text-xs" aria-label="Size Preset">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRESET_FAMILIES.map((fam) => (
              <SelectGroup key={fam.id}>
                <SelectLabel className="text-[10px] uppercase tracking-wider">{fam.label}</SelectLabel>
                {CANVAS_PRESETS.filter((p) => p.family === fam.id).map((p) => (
                  <SelectItem key={p.id} value={p.id} className="text-xs">
                    {p.label} · {p.width}×{p.height}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
            <SelectGroup>
              <SelectItem value="custom" className="text-xs">Custom</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end gap-2">
        <DimField label="W" value={canvas.width} onCommit={(n) => setCanvas({ presetId: 'custom', width: n })} />
        <DimField label="H" value={canvas.height} onCommit={(n) => setCanvas({ presetId: 'custom', height: n })} />
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2 text-xs"
          onClick={() => setCanvas({ presetId: 'custom', width: canvas.height, height: canvas.width })}
          aria-label="Swap width and height"
        >
          <ArrowLeftRightIcon className="size-4" />
        </Button>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-normal">Export Scale</Label>
        <ToggleGroup
          size="sm"
          variant="outline"
          className="w-full"
          value={[`${canvas.scale}`]}
          onValueChange={(v) => {
            const next = v[0]
            if (next) setCanvas({ scale: Number(next) as ExportScale })
          }}
        >
          {SCALES.map((s) => {
            const tooBig = canvas.width * s > limit || canvas.height * s > limit
            const item = (
              <ToggleGroupItem key={s} value={`${s}`} disabled={tooBig} className="flex-1 text-xs">
                {s}x
              </ToggleGroupItem>
            )
            return tooBig ? (
              <Tooltip key={s}>
                <TooltipTrigger render={<span className="flex-1" tabIndex={0} />}>{item}</TooltipTrigger>
                <TooltipContent>Exceeds this GPU's max canvas size ({limit}px)</TooltipContent>
              </Tooltip>
            ) : (
              item
            )
          })}
        </ToggleGroup>
      </div>

      {motionEnabled && (
        <div className="space-y-1.5">
          <Label className="text-xs font-normal">Video Frame Rate</Label>
          <Select
            value={`${videoFps}`}
            onValueChange={(v) => v && setVideoFps(Number(v) as 24 | 30 | 60)}
            items={VIDEO_FPS_ITEMS}
          >
            <SelectTrigger size="sm" className="w-full text-xs" aria-label="Video Frame Rate">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {VIDEO_FPS_OPTIONS.map((v) => (
                  <SelectItem key={v} value={`${v}`} className="text-xs">
                    {v} fps
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      )}

      <p className="text-[11px] tabular-nums text-muted-foreground">
        Output: {canvas.width * canvas.scale} × {canvas.height * canvas.scale} px
      </p>
      {motionEnabled && (
        <p className="text-[11px] tabular-nums text-muted-foreground">
          Video: {videoPlan.w}×{videoPlan.h} · {loopSec}s loop @ {videoFps}fps
        </p>
      )}
    </div>
  )
}

/** Custom W/H input: local text state while editing, parse+clamp only on commit
 *  (blur/Enter), snapping back to the store value on invalid input. Mirrors the
 *  SliderRow pattern so typing over a controlled numeric value doesn't fight the
 *  cursor on every keystroke. */
function DimField({ label, value, onCommit }: { label: string; value: number; onCommit: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null) // null = display mode
  const id = useId()
  useEffect(() => setText(null), [value])

  const commit = () => {
    if (text !== null) {
      const n = Number.parseInt(text, 10)
      if (Number.isFinite(n)) onCommit(Math.min(RANGES.canvasSize.max, Math.max(RANGES.canvasSize.min, n)))
    }
    setText(null)
  }

  return (
    <div className="flex-1 space-y-1">
      <Label htmlFor={id} className="text-xs font-normal">{label}</Label>
      <Input
        id={id}
        type="number"
        value={text ?? value}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="h-8 text-xs tabular-nums"
      />
    </div>
  )
}
