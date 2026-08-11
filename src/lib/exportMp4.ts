import { ArrayBufferTarget, Muxer } from 'mp4-muxer'
import { FlutedRenderer } from '@/renderer/FlutedRenderer'
import type { GradientState } from '@/store/types'
import { exportDims } from './canvasPresets'

export interface VideoPlan {
  w: number
  h: number
  frames: number
  bitrate: number
}

// H.264 requires even width/height.
function even(n: number): number {
  return n & ~1
}

/** Pure export math: even-ed dims, exact frame count for one loop, bitrate heuristic. */
export function videoExportPlan(canvas: GradientState['canvas'], loopSec: number, fps: number): VideoPlan {
  const { w, h } = exportDims(canvas)
  const ew = even(w)
  const eh = even(h)
  const frames = Math.max(2, Math.round(loopSec * fps))
  const bitrate = Math.min(40e6, Math.round(ew * eh * fps * 0.12))
  return { w: ew, h: eh, frames, bitrate }
}

export function videoFilename(canvas: GradientState['canvas'], fps: number, loopSec: number): string {
  const { w, h } = videoExportPlan(canvas, loopSec, fps)
  return `flutr_${canvas.presetId}_${canvas.scale}x_${w}x${h}_${fps}fps_${loopSec}s.mp4`
}

// Preference order for H.264 profile/level configs, tried via isConfigSupported.
const H264_CODECS = ['avc1.640034', 'avc1.640033', 'avc1.64002A', 'avc1.640028', 'avc1.42E01F']

/** Render the gradient as a seamless-loop MP4 (WebCodecs + mp4-muxer) and trigger a download. */
export async function exportMp4(
  state: GradientState,
  fps: number,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  if (typeof VideoEncoder === 'undefined') throw new Error('video-unsupported')

  const { w, h, frames: N, bitrate } = videoExportPlan(state.canvas, state.motion.loopSec, fps)

  let codec: string | null = null
  for (const candidate of H264_CODECS) {
    const support = await VideoEncoder.isConfigSupported({ codec: candidate, width: w, height: h, bitrate, framerate: fps })
    if (support.supported) {
      codec = candidate
      break
    }
  }
  if (!codec) throw new Error('video-unsupported')

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const renderer = new FlutedRenderer(canvas) // throws 'webgl-unavailable' if no context
  try {
    const buf = renderer.drawingBufferSize
    if (buf.w !== w || buf.h !== h) throw new Error('export-too-large')

    const muxer = new Muxer({
      target: new ArrayBufferTarget(),
      video: { codec: 'avc', width: w, height: h },
      fastStart: 'in-memory',
    })
    const enc = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => console.error(e),
    })
    enc.configure({ codec, width: w, height: h, bitrate, framerate: fps })

    const usPerFrame = 1e6 / fps
    for (let f = 0; f < N; f++) {
      renderer.drawAt(state, f / N)
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round(f * usPerFrame),
        duration: Math.round(usPerFrame),
      })
      enc.encode(frame, { keyFrame: f % fps === 0 })
      frame.close()
      onProgress?.(f, N)
      if (enc.encodeQueueSize > 10) await new Promise((r) => setTimeout(r, 0))
    }
    await enc.flush()
    muxer.finalize()
    onProgress?.(N, N)

    const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = videoFilename(state.canvas, fps, state.motion.loopSec)
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  } finally {
    renderer.dispose()
  }
}
