import { decodeState, encodeState } from './urlCodec'
import { useGradientStore } from './useGradientStore'

const HASH_PREFIX = '#s='

export function initStateFromUrl(): void {
  const hash = window.location.hash
  if (!hash.startsWith(HASH_PREFIX)) return
  const decoded = decodeState(hash.slice(HASH_PREFIX.length))
  if (decoded) useGradientStore.getState().setGradient(decoded)
}

export function startUrlSync(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const unsub = useGradientStore.subscribe((state, prev) => {
    if (state.gradient === prev.gradient) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      const url = `${window.location.pathname}${window.location.search}${HASH_PREFIX}${encodeState(state.gradient)}`
      window.history.replaceState(null, '', url)
    }, 400)
  })
  return () => {
    clearTimeout(timer)
    unsub()
  }
}
