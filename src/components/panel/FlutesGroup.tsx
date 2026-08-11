import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useGradientStore } from '@/store/useGradientStore'
import { RANGES } from '@/store/types'
import { SliderRow } from './SliderRow'

const QUICK_ANGLES = [
  { value: 0, label: 'Vertical' },
  { value: 45, label: 'Diagonal' },
  { value: 90, label: 'Horizontal' },
] as const

export function FlutesGroup() {
  const flutes = useGradientStore((s) => s.gradient.flutes)
  const { patch } = useGradientStore.getState()
  const setFlutes = (p: Partial<typeof flutes>) => patch({ flutes: { ...flutes, ...p } })

  return (
    <div className="space-y-2">
      <SliderRow label="Angle" value={flutes.angle} min={RANGES.fluteAngle.min} max={RANGES.fluteAngle.max} step={1} onChange={(v) => setFlutes({ angle: v })} format={(v) => `${Math.round(v)}°`} normalize={(n) => ((n % 180) + 180) % 180} />
      <div className="flex items-center justify-between py-1.5">
        <Label className="text-xs font-normal">Quick Set</Label>
        <ToggleGroup
          size="sm"
          variant="outline"
          value={QUICK_ANGLES.filter((a) => a.value === flutes.angle).map((a) => String(a.value))}
          onValueChange={(v) => {
            const next = v[0]
            if (next !== undefined) setFlutes({ angle: Number(next) })
          }}
        >
          {QUICK_ANGLES.map((a) => (
            <ToggleGroupItem key={a.value} value={String(a.value)} className="px-3 text-xs">
              {a.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <SliderRow label="Band Count" value={flutes.count} min={1} max={RANGES.fluteCount.max} step={1} onChange={(v) => setFlutes({ count: v })} format={(v) => `${Math.round(v)}`} />
      <SliderRow label="Displacement" value={flutes.depth} min={0} max={RANGES.fluteDepth.max} step={0.005} onChange={(v) => setFlutes({ depth: v })} />
      <SliderRow label="Flatness" value={flutes.flatness} min={0} max={1} step={0.01} onChange={(v) => setFlutes({ flatness: v })} />
    </div>
  )
}
