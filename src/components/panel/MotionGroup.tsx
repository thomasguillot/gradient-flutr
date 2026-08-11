import { DicesIcon } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useGradientStore } from '@/store/useGradientStore'
import { RANGES } from '@/store/types'
import { SliderRow } from './SliderRow'

export function MotionGroup() {
  const motionState = useGradientStore((s) => s.gradient.motion)
  const { patch, randomizeMotionPhases } = useGradientStore.getState()
  const setMotion = (p: Partial<typeof motionState>) => patch({ motion: { ...motionState, ...p } })
  const driftId = useId()

  return (
    <div className="space-y-2">
      <p className="rounded-md bg-muted/60 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
        Motion animates the preview. Export is smart: static → PNG, motion on
        → one seamless MP4 loop.
      </p>
      <div className="flex items-center justify-between py-1.5">
        <Label htmlFor={driftId} className="text-xs font-normal">Autonomous Drift</Label>
        <Switch id={driftId} checked={motionState.enabled} onCheckedChange={(v) => setMotion({ enabled: v })} />
      </div>
      <SliderRow label="Drift Amount" value={motionState.drift} min={0} max={RANGES.motionDrift.max} step={0.01} onChange={(v) => setMotion({ drift: v })} />
      <SliderRow label="Path Shape (H ↔ V)" value={motionState.pathShape} min={-1} max={1} step={0.01} onChange={(v) => setMotion({ pathShape: v })} />
      <SliderRow label="Loop Length" value={motionState.loopSec} min={2} max={30} step={0.5} onChange={(v) => setMotion({ loopSec: v })} format={(v) => `${v}s`} />
      <Button variant="secondary" size="sm" className="w-full" onClick={randomizeMotionPhases}>
        <DicesIcon className="size-4" />
        Randomise Motion
      </Button>
    </div>
  )
}
