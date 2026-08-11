import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useState } from 'react'
import { ChevronDownIcon, CopyIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useGradientStore } from '@/store/useGradientStore'
import { MAX_NODES, MIN_NODES, RANGES } from '@/store/types'
import type { NodeShape } from '@/store/types'
import { SliderRow } from './SliderRow'

const SHAPE_LABELS: Record<NodeShape, string> = { round: 'Round', diamond: 'Diamond', square: 'Square' }

// base-ui's Select.Value resolves the trigger label via `items` on Select.Root
// (see src/components/ui/select.tsx) rather than from SelectItem children.
const SHAPE_ITEMS = (Object.keys(SHAPE_LABELS) as NodeShape[]).map((s) => ({ value: s, label: SHAPE_LABELS[s] }))

export function ColorsGroup() {
  const nodes = useGradientStore((s) => s.gradient.nodes)
  const blend = useGradientStore((s) => s.gradient.blend)
  const edgeContrast = useGradientStore((s) => s.gradient.edgeContrast)
  const mutedness = useGradientStore((s) => s.gradient.mutedness)
  const showHandles = useGradientStore((s) => s.showHandles)
  const { patch, addNode, setShowHandles } = useGradientStore.getState()
  const showHandlesId = useId()

  return (
    <div className="space-y-2">
      <div className="divide-y divide-border/60">
        <AnimatePresence initial={false}>
          {nodes.map((_, i) => (
            <NodeCard key={i} index={i} />
          ))}
        </AnimatePresence>
      </div>
      <Button variant="secondary" size="sm" className="w-full" onClick={addNode} disabled={nodes.length >= MAX_NODES}>
        <PlusIcon className="size-4" />
        Add Colour
      </Button>
      <SliderRow label="Blend Softness" value={blend} min={RANGES.blend.min} max={RANGES.blend.max} step={0.01} onChange={(v) => patch({ blend: v })} />
      <SliderRow label="Edge Contrast" value={edgeContrast} min={0} max={1} step={0.01} onChange={(v) => patch({ edgeContrast: v })} />
      <SliderRow label="Mutedness" value={mutedness} min={0} max={1} step={0.01} onChange={(v) => patch({ mutedness: v })} />
      <div className="flex items-center justify-between py-1.5">
        <Label htmlFor={showHandlesId} className="text-xs font-normal">Show Point Handles</Label>
        <Switch id={showHandlesId} checked={showHandles} onCheckedChange={setShowHandles} />
      </div>
    </div>
  )
}

function NodeCard({ index }: { index: number }) {
  const node = useGradientStore((s) => s.gradient.nodes[index])
  const count = useGradientStore((s) => s.gradient.nodes.length)
  const { patchNode, duplicateNode, removeNode } = useGradientStore.getState()

  // Local-text-state pattern (see SliderRow): free editing while typing, commit a
  // valid #rrggbb as soon as it matches, snap back to the store value on invalid blur.
  const [hexText, setHexText] = useState<string | null>(null) // null = display mode
  const [open, setOpen] = useState(false)
  useEffect(() => setHexText(null), [node?.color])

  if (!node) return null

  const onHexChange = (raw: string) => {
    setHexText(raw)
    const v = raw.trim()
    if (/^#?[0-9a-fA-F]{6}$/.test(v)) patchNode(index, { color: v.startsWith('#') ? v.toLowerCase() : `#${v.toLowerCase()}` })
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.18 }}
      className="overflow-hidden"
    >
      <div className="py-1.5">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="size-7 flex-none text-muted-foreground"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Collapse colour settings' : 'Expand colour settings'}
            aria-expanded={open}
          >
            <ChevronDownIcon className={`size-3.5 transition-transform ${open ? '' : '-rotate-90'}`} />
          </Button>
          {/* The swatch IS the native colour input — one click opens the OS picker. */}
          <input
            type="color"
            value={node.color}
            onChange={(e) => patchNode(index, { color: e.target.value })}
            aria-label={`Node ${index + 1} colour`}
            className="size-6 flex-none cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 ring-1 ring-black/30 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0"
          />
          {/* Inline, always-editable hex — no popover hop. */}
          <input
            value={hexText ?? node.color.toUpperCase()}
            onChange={(e) => onHexChange(e.target.value)}
            onBlur={() => setHexText(null)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            spellCheck={false}
            className="w-[4.5rem] rounded bg-transparent px-1 text-xs uppercase tabular-nums text-muted-foreground outline-none focus:bg-muted focus:text-foreground"
            aria-label="Hex value"
          />
          <Select value={node.shape} onValueChange={(v) => patchNode(index, { shape: v as NodeShape })} items={SHAPE_ITEMS}>
            <SelectTrigger size="sm" className="ml-auto h-7 w-24 text-xs" aria-label="Colour shape">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SHAPE_LABELS) as NodeShape[]).map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  {SHAPE_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 flex-none text-muted-foreground"
            disabled={count >= MAX_NODES}
            onClick={() => duplicateNode(index)}
            aria-label="Duplicate colour"
          >
            <CopyIcon className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 flex-none text-destructive hover:bg-destructive/10 hover:text-destructive"
            disabled={count <= MIN_NODES}
            onClick={() => removeNode(index)}
            aria-label="Remove colour"
          >
            <Trash2Icon className="size-3.5" />
          </Button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="space-y-1 pb-1 pl-9">
                <SliderRow label="Width" value={node.width} min={RANGES.nodeWidth.min} max={RANGES.nodeWidth.max} step={0.05} onChange={(v) => patchNode(index, { width: v })} />
                <SliderRow label="Height" value={node.height} min={RANGES.nodeHeight.min} max={RANGES.nodeHeight.max} step={0.05} onChange={(v) => patchNode(index, { height: v })} />
                <SliderRow label="Rotate" value={node.rotation} min={-90} max={90} step={1} onChange={(v) => patchNode(index, { rotation: v })} format={(v) => `${Math.round(v)}°`} />
                <SliderRow label="Influence" value={node.influence} min={0} max={3} step={0.05} onChange={(v) => patchNode(index, { influence: v })} />
                <SliderRow label="Drift" value={node.drift} min={0} max={2} step={0.05} onChange={(v) => patchNode(index, { drift: v })} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
