import { describe, it, expect } from 'vitest'
import { isAnswerCorrect } from './questions'

describe('isAnswerCorrect', () => {
  it('matches a correct single-answer MCQ', () => {
    const q = { type: 'mcq', correct: ['B'] }
    expect(isAnswerCorrect(q, 'B')).toBe(true)
    expect(isAnswerCorrect(q, 'A')).toBe(false)
  })

  it('requires an exact set match for MSQ', () => {
    const q = { type: 'msq', correct: ['A', 'C'] }
    expect(isAnswerCorrect(q, ['A', 'C'])).toBe(true)
    expect(isAnswerCorrect(q, ['C', 'A'])).toBe(true)
    expect(isAnswerCorrect(q, ['A'])).toBe(false)
    expect(isAnswerCorrect(q, ['A', 'C', 'D'])).toBe(false)
  })

  it('checks numerical answers fall within the accepted range', () => {
    const q = { type: 'numerical', answerRange: [35.8, 36.2] }
    expect(isAnswerCorrect(q, '36')).toBe(true)
    expect(isAnswerCorrect(q, '35.9')).toBe(true)
    expect(isAnswerCorrect(q, '40')).toBe(false)
    expect(isAnswerCorrect(q, 'not a number')).toBe(false)
  })

  it('treats an empty or missing response as incorrect, not a crash', () => {
    const q = { type: 'mcq', correct: ['A'] }
    expect(isAnswerCorrect(q, null)).toBe(false)
    expect(isAnswerCorrect(q, undefined)).toBe(false)
  })
})
