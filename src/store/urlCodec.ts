import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type { GradientState } from './types'
import { clampState } from './validate'

const VERSION = 2

export function encodeState(state: GradientState): string {
  return compressToEncodedURIComponent(JSON.stringify({ v: VERSION, ...state }))
}

/** Mutates a v1 payload's `flutes.orientation` ('h' | 'v') into v2's `flutes.angle`
 *  (degrees) in place, so it can flow through the same `clampState` as native v2. */
function migrateV1(payload: Record<string, unknown>): Record<string, unknown> {
  const flutes = payload.flutes as Record<string, unknown> | undefined
  const orientation = flutes?.orientation
  const angle = orientation === 'h' ? 90 : orientation === 'v' ? 0 : 0
  if (flutes) {
    const { orientation: _orientation, ...rest } = flutes
    payload.flutes = { ...rest, angle }
  }
  return payload
}

export function decodeState(encoded: string): GradientState | null {
  if (!encoded) return null
  try {
    const json = decompressFromEncodedURIComponent(encoded)
    if (!json) return null
    const parsed: unknown = JSON.parse(json)
    if (typeof parsed !== 'object' || parsed === null) return null
    const v = (parsed as { v?: unknown }).v
    if (v !== VERSION && v !== 1) return null
    const payload = v === 1 ? migrateV1(parsed as Record<string, unknown>) : parsed
    return clampState(payload)
  } catch {
    return null
  }
}
