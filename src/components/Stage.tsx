import { useEffect, useRef, useState } from 'react'
import { FlutedRenderer } from '@/renderer/FlutedRenderer'
import { useGradientStore } from '@/store/useGradientStore'
import { NodeHandles } from './NodeHandles'

/** Current loop phase (0..1) of the preview — used by export to freeze the visible moment. */
export function currentPhase(loopSec: number): number {
  const t = performance.now() / 1000 / loopSec
  return t - Math.floor(t)
}

export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [glError, setGlError] = useState<'unavailable' | 'lost' | null>(null)
  // Survives React StrictMode's synchronous cleanup-then-remount so a pending
  // GL context disposal can be cancelled before it runs (see effect below).
  const disposeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    // StrictMode double-invokes this effect synchronously (mount -> cleanup -> mount).
    // If a previous invocation's cleanup already queued a context disposal, cancel it —
    // the canvas (and its still-live WebGL context) is being reused, not torn down.
    if (disposeTimerRef.current !== undefined) {
      clearTimeout(disposeTimerRef.current)
      disposeTimerRef.current = undefined
    }

    let renderer: FlutedRenderer
    try {
      renderer = new FlutedRenderer(canvas)
    } catch {
      setGlError('unavailable')
      return
    }

    const onLost = (e: Event) => {
      e.preventDefault()
      setGlError('lost') // simple + honest: show the card; reload restores
    }
    canvas.addEventListener('webglcontextlost', onLost)

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const cssSize = () => {
      const pad = 48
      const aw = wrap.clientWidth - pad
      const ah = wrap.clientHeight - pad
      const { canvas: c } = useGradientStore.getState().gradient
      const r = c.width / c.height
      let w = aw
      let h = aw / r
      if (h > ah) {
        h = ah
        w = ah * r
      }
      return { w, h }
    }
    const resizeBacking = () => {
      const { w, h } = cssSize()
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      // Resizing the backing store clears the canvas — redraw in the same task.
      const { gradient } = useGradientStore.getState()
      renderer.drawAt(gradient, currentPhase(gradient.motion.loopSec))
    }
    const fit = () => {
      const { w, h } = cssSize()
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      resizeBacking()
    }
    fit()
    // During continuous resizes (window drag, panel slide) only the CSS size
    // tracks the layout — the browser scales the existing render, which never
    // flashes. The backing store resizes once, after the resize settles.
    let settle: ReturnType<typeof setTimeout> | undefined
    const ro = new ResizeObserver(() => {
      const { w, h } = cssSize()
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      clearTimeout(settle)
      settle = setTimeout(resizeBacking, 150)
    })
    ro.observe(wrap)
    // re-fit when canvas dimensions change in the store
    // (compare primitives, not object identity: clampState rebuilds `canvas` as a new
    // object literal on every store mutation, so identity comparison would re-fit —
    // and reallocate the WebGL drawing buffer — on every drag pointermove)
    const unsub = useGradientStore.subscribe((s, prev) => {
      if (
        s.gradient.canvas.width !== prev.gradient.canvas.width ||
        s.gradient.canvas.height !== prev.gradient.canvas.height
      ) {
        fit()
      }
    })

    let raf = 0
    const loop = () => {
      const { gradient } = useGradientStore.getState()
      renderer.drawAt(gradient, currentPhase(gradient.motion.loopSec))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(settle)
      ro.disconnect()
      unsub()
      canvas.removeEventListener('webglcontextlost', onLost)
      // Defer disposal instead of calling it synchronously: a WebGL context that has
      // been force-lost via WEBGL_lose_context cannot be replaced by a fresh context
      // on the same <canvas> node (getContext keeps returning the same lost context).
      // Deferring lets a StrictMode remount cancel this before it actually runs.
      disposeTimerRef.current = setTimeout(() => renderer.dispose(), 0)
    }
  }, [])

  if (glError) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-sm rounded-lg border p-6 text-center">
          <h2 className="mb-2 font-semibold">{glError === 'lost' ? 'Graphics context lost' : 'WebGL unavailable'}</h2>
          <p className="text-sm text-muted-foreground">
            {glError === 'lost'
              ? 'The graphics context was lost. Reload the page to continue.'
              : 'This tool draws with WebGL. Try a different browser, or check that hardware acceleration is enabled.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div ref={wrapRef} className="relative flex flex-1 items-center justify-center overflow-hidden">
      <div className="relative shadow-2xl ring-1 ring-border">
        <canvas ref={canvasRef} className="block" />
        <NodeHandles />
      </div>
    </div>
  )
}
