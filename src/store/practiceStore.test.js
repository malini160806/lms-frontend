import { describe, it, expect, beforeEach } from 'vitest'
import { usePracticeStore, UNLOCK_THRESHOLD, MASTERY_THRESHOLD } from './practiceStore'

describe('practiceStore', () => {
  beforeEach(() => {
    usePracticeStore.getState().reset()
  })

  it('always unlocks the very first topic in the syllabus', () => {
    expect(usePracticeStore.getState().isTopicUnlocked('topic-som-1-1')).toBe(true)
  })

  it('unlocks a topic once the previous one clears the unlock threshold', () => {
    // seeded: topic-som-1-1 is at 92%, well above the threshold
    expect(usePracticeStore.getState().isTopicUnlocked('topic-som-1-2')).toBe(true)
  })

  it('keeps a topic locked while the previous one is below the unlock threshold', () => {
    // seeded: topic-som-2-1 is at 40%, below UNLOCK_THRESHOLD
    expect(usePracticeStore.getState().isTopicUnlocked('topic-som-2-2')).toBe(false)
  })

  it('unlocks the next topic once a passing attempt is recorded', () => {
    expect(usePracticeStore.getState().isTopicUnlocked('topic-som-2-2')).toBe(false)
    usePracticeStore.getState().recordAttempt('topic-som-2-1', UNLOCK_THRESHOLD)
    expect(usePracticeStore.getState().isTopicUnlocked('topic-som-2-2')).toBe(true)
  })

  it('only marks a topic mastered once it reaches the mastery threshold', () => {
    usePracticeStore.getState().recordAttempt('topic-som-2-2', MASTERY_THRESHOLD - 1)
    expect(usePracticeStore.getState().isTopicMastered('topic-som-2-2')).toBe(false)
    usePracticeStore.getState().recordAttempt('topic-som-2-2', MASTERY_THRESHOLD)
    expect(usePracticeStore.getState().isTopicMastered('topic-som-2-2')).toBe(true)
  })

  it('keeps the best score across multiple attempts rather than overwriting with a worse one', () => {
    usePracticeStore.getState().recordAttempt('topic-sa-1-1', 90)
    usePracticeStore.getState().recordAttempt('topic-sa-1-1', 50)
    expect(usePracticeStore.getState().getTopicProgress('topic-sa-1-1').bestPercent).toBe(90)
  })
})
