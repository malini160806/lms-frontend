import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useExamStore } from './examStore'

describe('examStore', () => {
  beforeEach(() => {
    useExamStore.setState({ attempts: {} })
  })

  it('computes remaining seconds from the duration at start', () => {
    useExamStore.getState().startAttempt('test-x', 10)
    const remaining = useExamStore.getState().getRemainingSeconds('test-x')
    expect(remaining).toBeGreaterThan(590)
    expect(remaining).toBeLessThanOrEqual(600)
  })

  it('returns 0 (not a stale default) once the end time has passed', () => {
    vi.useFakeTimers()
    useExamStore.getState().startAttempt('test-y', 10)
    vi.advanceTimersByTime(11 * 60 * 1000)
    expect(useExamStore.getState().getRemainingSeconds('test-y')).toBe(0)
    vi.useRealTimers()
  })

  it('does not restart an attempt that is already in progress', () => {
    useExamStore.getState().startAttempt('test-z', 10)
    useExamStore.getState().setResponse('test-z', 'q1', 'A')
    useExamStore.getState().startAttempt('test-z', 10)
    expect(useExamStore.getState().getAttempt('test-z').responses.q1).toBe('A')
  })

  it('starts a fresh attempt if the previous one was already submitted', () => {
    useExamStore.getState().startAttempt('test-w', 10)
    useExamStore.getState().setResponse('test-w', 'q1', 'A')
    useExamStore.getState().submitAttempt('test-w')
    useExamStore.getState().startAttempt('test-w', 10)
    expect(useExamStore.getState().getAttempt('test-w').responses.q1).toBeUndefined()
    expect(useExamStore.getState().getAttempt('test-w').submitted).toBe(false)
  })
})
