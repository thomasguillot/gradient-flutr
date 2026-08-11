import type { GradientState } from '@/store/types'
import { MAX_NODES, SHAPE_EXPONENT } from '@/store/types'
import { pointsAtPhase } from './motion'
import { FRAG_SRC, VERT_SRC } from './shader'

const UNIFORMS = [
  'u_res', 'u_grain', 'u_grainSize', 'u_count', 'u_pts', 'u_cols', 'u_pw', 'u_sx', 'u_sy',
  'u_rot', 'u_inf', 'u_quantity', 'u_fluteDepth', 'u_fluteSharp', 'u_bezierSharp',
  'u_blend', 'u_mute', 'u_angle',
] as const

type UniformName = (typeof UNIFORMS)[number]

function hexRGB(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ]
}

export class FlutedRenderer {
  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private u: Record<UniformName, WebGLUniformLocation | null>
  readonly canvas: HTMLCanvasElement

  /** Actual GL drawing buffer size, which the browser silently clamps to the GPU's
   *  max renderbuffer/texture size if the requested canvas dims exceed it. Compare
   *  against the requested size to detect silent downsizing. */
  get drawingBufferSize(): { w: number; h: number } {
    return { w: this.gl.drawingBufferWidth, h: this.gl.drawingBufferHeight }
  }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: true })
    if (!gl) throw new Error('webgl-unavailable')
    this.gl = gl

    const compile = (type: number, src: string): WebGLShader => {
      const sh = gl.createShader(type)
      if (!sh) throw new Error('shader-create-failed')
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh)
        gl.deleteShader(sh)
        throw new Error(`shader-compile-failed: ${log ?? 'unknown'}`)
      }
      return sh
    }

    const program = gl.createProgram()
    if (!program) throw new Error('program-create-failed')
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT_SRC))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG_SRC))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`program-link-failed: ${gl.getProgramInfoLog(program) ?? 'unknown'}`)
    }
    this.program = program
    gl.useProgram(program)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    this.u = Object.fromEntries(
      UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]),
    ) as Record<UniformName, WebGLUniformLocation | null>
  }

  drawAt(state: GradientState, phase: number): void {
    const { gl, u, canvas } = this
    const n = state.nodes.length
    const pts = pointsAtPhase(state.nodes, state.motion, phase)

    gl.useProgram(this.program)
    gl.uniform2f(u.u_res, canvas.width, canvas.height)
    gl.uniform1f(u.u_grain, state.grain.amount)
    gl.uniform1f(u.u_grainSize, state.grain.size)
    gl.uniform1f(u.u_count, n)

    const flat: number[] = []
    const cols: number[] = []
    const pw: number[] = []
    const sx: number[] = []
    const sy: number[] = []
    const rot: number[] = []
    const inf: number[] = []
    for (let i = 0; i < MAX_NODES; i++) {
      if (i < n) {
        const node = state.nodes[i]
        flat.push(pts[i].x, pts[i].y)
        cols.push(...hexRGB(node.color))
        pw.push(SHAPE_EXPONENT[node.shape])
        sx.push(1.0 / Math.max(node.width, 0.05))
        sy.push(1.0 / Math.max(node.height, 0.05))
        rot.push((node.rotation * Math.PI) / 180)
        inf.push(node.influence)
      } else {
        flat.push(0, 0)
        cols.push(0, 0, 0)
        pw.push(2)
        sx.push(1)
        sy.push(1)
        rot.push(0)
        inf.push(0)
      }
    }
    gl.uniform2fv(u.u_pts, new Float32Array(flat))
    gl.uniform3fv(u.u_cols, new Float32Array(cols))
    gl.uniform1fv(u.u_pw, new Float32Array(pw))
    gl.uniform1fv(u.u_sx, new Float32Array(sx))
    gl.uniform1fv(u.u_sy, new Float32Array(sy))
    gl.uniform1fv(u.u_rot, new Float32Array(rot))
    gl.uniform1fv(u.u_inf, new Float32Array(inf))
    gl.uniform1f(u.u_quantity, state.flutes.count)
    gl.uniform1f(u.u_fluteDepth, state.flutes.depth)
    gl.uniform1f(u.u_fluteSharp, state.flutes.flatness)
    gl.uniform1f(u.u_bezierSharp, state.edgeContrast)
    gl.uniform1f(u.u_blend, state.blend)
    gl.uniform1f(u.u_mute, state.mutedness)
    gl.uniform1f(u.u_angle, (state.flutes.angle * Math.PI) / 180)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  dispose(): void {
    const ext = this.gl.getExtension('WEBGL_lose_context')
    ext?.loseContext()
  }
}
