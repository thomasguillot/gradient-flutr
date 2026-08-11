import { useGradientStore } from '@/store/useGradientStore'
import { RANGES } from '@/store/types'
import { SliderRow } from './SliderRow'

export function GrainGroup() {
  const grain = useGradientStore((s) => s.gradient.grain)
  const { patch } = useGradientStore.getState()
  const setGrain = (p: Partial<typeof grain>) => patch({ grain: { ...grain, ...p } })

  return (
    <div className="space-y-2">
      <SliderRow label="Film Grain" value={grain.amount} min={0} max={RANGES.grainAmount.max} step={0.005} onChange={(v) => setGrain({ amount: v })} />
      <SliderRow label="Grain Size" value={grain.size} min={1} max={RANGES.grainSize.max} step={0.5} onChange={(v) => setGrain({ size: v })} format={(v) => `${v}px`} />
    </div>
  )
}
