// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defaultState } from './types'
import { encodeState } from './urlCodec'
import { initStateFromUrl, startUrlSync } from './urlSync'
import { useGradientStore } from './useGradientStore'

describe('urlSync', () => {
  beforeEach(() => {
    useGradientStore.getState().setGradient(defaultState())
    window.location.hash = ''
  })

  describe('initStateFromUrl', () => {
    it('applies a valid #s= hash to the store', () => {
      const state = defaultState()
      state.blend = 1.5
      window.location.hash = `#s=${encodeState(state)}`
      initStateFromUrl()
      expect(useGradientStore.getState().gradient.blend).toBe(1.5)
    })

    it('ignores a missing hash', () => {
      window.location.hash = ''
      const before = useGradientStore.getState().gradient
      initStateFromUrl()
      expect(useGradientStore.getState().gradient).toBe(before)
    })

    it('ignores an invalid hash', () => {
      window.location.hash = '#s=not-a-valid-payload'
      const before = useGradientStore.getState().gradient
      initStateFromUrl()
      expect(useGradientStore.getState().gradient).toBe(before)
    })
  })

  describe('startUrlSync', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('debounce-writes the hash after a store change', () => {
      const stop = startUrlSync()
      useGradientStore.getState().patch({ blend: 1.2 })
      // debounced: no write yet
      expect(window.location.hash).toBe('')
      vi.advanceTimersByTime(400)
      expect(window.location.hash).toContain('#s=')
      stop()
    })

    it('unsubscribe stops further writes', () => {
      const stop = startUrlSync()
      useGradientStore.getState().patch({ blend: 1.2 })
      vi.advanceTimersByTime(400)
      const hashAfterFirstWrite = window.location.hash
      expect(hashAfterFirstWrite).toContain('#s=')

      stop()
      useGradientStore.getState().patch({ blend: 1.8 })
      vi.advanceTimersByTime(400)
      expect(window.location.hash).toBe(hashAfterFirstWrite)
    })
  })
})
