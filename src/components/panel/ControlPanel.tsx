import type { LucideIcon } from 'lucide-react'
import { BlindsIcon, GripIcon, LayoutGridIcon, ProportionsIcon, SwatchBookIcon, WindIcon } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { CanvasGroup } from './CanvasGroup'
import { ColorsGroup } from './ColorsGroup'
import { FlutesGroup } from './FlutesGroup'
import { GrainGroup } from './GrainGroup'
import { MotionGroup } from './MotionGroup'
import { PresetsGroup } from './PresetsGroup'

const GROUPS: Array<{ id: string; label: string; Icon: LucideIcon; Comp: () => React.JSX.Element }> = [
  { id: 'presets', label: 'Presets', Icon: LayoutGridIcon, Comp: PresetsGroup },
  { id: 'colors', label: 'Colours', Icon: SwatchBookIcon, Comp: ColorsGroup },
  { id: 'motion', label: 'Motion', Icon: WindIcon, Comp: MotionGroup },
  { id: 'flutes', label: 'Fluted Bands', Icon: BlindsIcon, Comp: FlutesGroup },
  { id: 'grain', label: 'Grain', Icon: GripIcon, Comp: GrainGroup },
  { id: 'canvas', label: 'Canvas & Export', Icon: ProportionsIcon, Comp: CanvasGroup },
]

export function ControlPanel() {
  return (
    <Accordion multiple defaultValue={['colors', 'flutes', 'canvas']} className="space-y-2 py-3 pr-3">
      {GROUPS.map(({ id, label, Icon, Comp }) => (
        <AccordionItem key={id} value={id} className="rounded-lg border bg-card px-3 shadow-xs last:border-b">
          <AccordionTrigger className="py-3 text-xs font-semibold text-foreground hover:no-underline">
            <span className="flex items-center gap-2">
              <Icon className="size-4 text-muted-foreground" />
              {label}
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <Comp />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
