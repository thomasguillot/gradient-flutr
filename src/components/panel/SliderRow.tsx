import { useEffect, useState } from 'react'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'

interface SliderRowProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  format?: (v: number) => string
  /** Applied to the typed number before min/max clamping (e.g. wrap angles instead of clamping them). */
  normalize?: (n: number) => number
}

export function SliderRow({ label, value, min, max, step, onChange, format, normalize }: SliderRowProps) {
  const [text, setText] = useState<string | null>(null) // null = display mode
  useEffect(() => setText(null), [value])

  const shown = format ? format(value) : `${Math.round(value * 100) / 100}`

  const commit = () => {
    if (text !== null) {
      let n = Number.parseFloat(text)
      if (Number.isFinite(n)) {
        if (normalize) n = normalize(n)
        onChange(Math.min(max, Math.max(min, n)))
      }
    }
    setText(null)
  }

  return (
    <div className="space-y-1.5 py-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-normal text-foreground/80">{label}</Label>
        <input
          className="w-14 rounded bg-transparent px-1 text-right text-xs tabular-nums text-muted-foreground outline-none focus:bg-muted focus:text-foreground"
          value={text ?? shown}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
          inputMode="decimal"
          aria-label={`${label} value`}
        />
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        aria-label={label}
        // The generated Slider wrapper isn't generic (its props type defaults Value to
        // `number | readonly number[]`), so onValueChange's value is typed as that union
        // rather than as `number[]` for this single-thumb case. Narrow at runtime instead.
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
      />
    </div>
  )
}
