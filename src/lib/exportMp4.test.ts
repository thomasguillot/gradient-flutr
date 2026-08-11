import { describe, expect, it } from 'vitest'
import { videoExportPlan, videoFilename } from './exportMp4'

describe('videoExportPlan', () => {
  it('rounds width and height down to even numbers', () => {
    expect(videoExportPlan({ presetId: 'iphone', width: 393, height: 852, scale: 1 }, 8, 30)).toMatchObject({
      w: 392, h: 852,
    })
  })

  it('leaves already-even dimensions unchanged', () => {
    expect(videoExportPlan({ presetId: 'custom', width: 800, height: 600, scale: 1 }, 8, 30)).toMatchObject({
      w: 800, h: 600,
    })
  })

  it('computes exact frame count for one loop', () => {
    expect(videoExportPlan({ presetId: 'iphone', width: 393, height: 852, scale: 2 }, 8, 30).frames).toBe(240)
    expect(videoExportPlan({ presetId: 'custom', width: 800, height: 600, scale: 1 }, 2, 24).frames).toBe(48)
  })

  it('never returns fewer than 2 frames, even for a contrived tiny duration/fps', () => {
    expect(videoExportPlan({ presetId: 'custom', width: 800, height: 600, scale: 1 }, 0.01, 1).frames).toBe(2)
  })

  it('caps bitrate at 40e6 for huge dimensions', () => {
    const plan = videoExportPlan({ presetId: 'custom', width: 8192, height: 8192, scale: 1 }, 8, 60)
    expect(plan.bitrate).toBe(40e6)
  })

  it('computes bitrate as round(w*h*fps*0.12) using the even-ed dims for small dimensions', () => {
    const plan = videoExportPlan({ presetId: 'custom', width: 320, height: 240, scale: 1 }, 2, 24)
    expect(plan.bitrate).toBe(Math.round(320 * 240 * 24 * 0.12))
  })
})

describe('videoFilename', () => {
  it('builds the export filename from even-ed dims, fps, and loop length', () => {
    expect(
      videoFilename({ presetId: 'iphone', width: 393, height: 852, scale: 2 }, 30, 8),
    ).toBe('flutr_iphone_2x_786x1704_30fps_8s.mp4')
  })
})
