import { motion, useAnimationControls } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DicesIcon, DownloadIcon, Link2Icon, PanelRightCloseIcon, PanelRightOpenIcon } from 'lucide-react'
import { currentPhase } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { appIconDataUrl } from '@/lib/appIcon'
import { exportMp4 } from '@/lib/exportMp4'
import { exportPng } from '@/lib/exportPng'
import { encodeState } from '@/store/urlCodec'
import { useGradientStore } from '@/store/useGradientStore'

const FAVICON_DEBOUNCE_MS = 300

/** App icon rebuilt from the current palette: instant in the header,
 *  debounced into the favicon so colour-picker drags don't thrash the tab. */
function useAppIcon(): string {
  const colorKey = useGradientStore((s) => s.gradient.nodes.map((node) => node.color).join(','))
  const url = useMemo(() => appIconDataUrl(colorKey.split(',')), [colorKey])
  useEffect(() => {
    const id = setTimeout(() => {
      const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
      if (link) link.href = url
    }, FAVICON_DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [url])
  return url
}

const VIDEO_UNSUPPORTED_MESSAGE = 'Video export needs WebCodecs — try Chrome, Edge, or Safari'

/** Maps a thrown export error to toast copy. `genericMessage` is the fallback for
 *  errors that aren't one of the known sentinel messages — callers supply context-
 *  specific copy (PNG vs. MP4) since the shared sentinels don't carry that context. */
function exportErrorMessage(err: unknown, genericMessage: string): string {
  const message = err instanceof Error ? err.message : null
  if (message === 'webgl-unavailable') return 'WebGL unavailable'
  if (message === 'export-too-large') return "Too large for this GPU — reduce size or scale"
  if (message === 'video-unsupported') return VIDEO_UNSUPPORTED_MESSAGE
  return genericMessage
}

export function Header() {
  const iconUrl = useAppIcon()
  const [exportingPng, setExportingPng] = useState(false)
  const [videoProgress, setVideoProgress] = useState<number | null>(null)
  const motionEnabled = useGradientStore((s) => s.gradient.motion.enabled)
  const panelOpen = useGradientStore((s) => s.panelOpen)
  const dice = useAnimationControls()
  const anyExporting = exportingPng || videoProgress !== null

  const onRandomise = () => {
    useGradientStore.getState().randomize()
    void dice.start({ rotate: [0, -12, 10, 0], transition: { duration: 0.4 } })
  }

  const onShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#s=${encodeState(useGradientStore.getState().gradient)}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied — anyone opening it sees this exact gradient')
    } catch {
      toast.error('Could not copy link')
    }
  }

  const onExportPng = async () => {
    setExportingPng(true)
    try {
      const g = useGradientStore.getState().gradient
      await exportPng(g, currentPhase(g.motion.loopSec))
      toast.success('PNG saved')
    } catch (err) {
      toast.error(exportErrorMessage(err, 'Export failed — try a smaller size'))
    } finally {
      setExportingPng(false)
    }
  }

  const onExportMp4 = async () => {
    setVideoProgress(0)
    try {
      const { gradient, videoFps } = useGradientStore.getState()
      await exportMp4(gradient, videoFps, (done, total) => setVideoProgress(total > 0 ? done / total : 0))
      toast.success('MP4 saved — one seamless loop')
    } catch (err) {
      toast.error(exportErrorMessage(err, 'Video export failed'))
    } finally {
      setVideoProgress(null)
    }
  }

  const onExport = motionEnabled ? onExportMp4 : onExportPng
  const exportLabel = motionEnabled
    ? videoProgress !== null
      ? `Exporting… ${Math.round(videoProgress * 100)}%`
      : 'Export MP4'
    : exportingPng
      ? 'Exporting…'
      : 'Export PNG'

  return (
    <header className="flex h-12 flex-none items-center gap-2 border-b px-4">
      <img src={iconUrl} alt="" className="size-6 rounded-md" />
      <h1 className="text-sm font-semibold tracking-tight">Gradient Flutr</h1>
      <div className="ml-auto flex items-center gap-2">
        <motion.div animate={dice}>
          <Button variant="ghost" size="sm" onClick={onRandomise}>
            <DicesIcon className="size-4" />
            Randomise
          </Button>
        </motion.div>
        <Button variant="ghost" size="sm" onClick={onShare}>
          <Link2Icon className="size-4" />
          Share
        </Button>
        <Button size="sm" onClick={onExport} disabled={anyExporting}>
          <DownloadIcon className="size-4" />
          {exportLabel}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => useGradientStore.getState().setPanelOpen(!panelOpen)}
          aria-label={panelOpen ? 'Hide controls' : 'Show controls'}
          aria-expanded={panelOpen}
          aria-controls="panel-root"
        >
          {panelOpen ? <PanelRightCloseIcon className="size-4" /> : <PanelRightOpenIcon className="size-4" />}
        </Button>
      </div>
    </header>
  )
}
