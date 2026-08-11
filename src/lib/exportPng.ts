import { FlutedRenderer } from '@/renderer/FlutedRenderer'
import type { GradientState } from '@/store/types'
import { exportDims, exportFilename } from './canvasPresets'

/** Render the gradient at full export resolution and trigger a PNG download. */
export async function exportPng(state: GradientState, phase: number): Promise<void> {
  const { w, h } = exportDims(state.canvas)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const renderer = new FlutedRenderer(canvas) // throws 'webgl-unavailable' if no context
  try {
    // The browser silently clamps the GL drawing buffer to the GPU's max renderbuffer/
    // texture size instead of failing, which would otherwise produce a soft, upscaled
    // PNG with no indication anything went wrong. Fail loudly instead.
    const buf = renderer.drawingBufferSize
    if (buf.w !== w || buf.h !== h) throw new Error('export-too-large')
    renderer.drawAt(state, phase)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('export-failed')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = exportFilename(state.canvas)
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  } finally {
    renderer.dispose()
  }
}
