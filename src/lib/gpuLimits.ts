let cached: number | null = null

/** Max square canvas size this GPU can render to, capped at 16384. Cached after first probe. */
export function maxCanvasSize(): number {
  if (cached !== null) return cached
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl')
    if (!gl) return (cached = 4096)
    const tex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number
    const rb = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    cached = Math.min(tex, rb, 16384)
  } catch {
    cached = 4096
  }
  return cached
}
