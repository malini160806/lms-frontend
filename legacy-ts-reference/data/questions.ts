import type { DifficultyLevel, Question, QuestionType } from '@/types'
import { chapters, subjects, topics } from './courses'

const DIFFICULTIES: DifficultyLevel[] = ['easy', 'medium', 'hard']
const TYPES: QuestionType[] = ['mcq', 'mcq', 'mcq', 'msq', 'numerical', 'assertion-reason']

const OPTION_SETS: Record<string, string[][]> = {
  default: [
    ['It increases linearly with the applied load', 'It remains constant irrespective of load', 'It decreases with increasing load', 'It depends only on material density'],
    ['Directly proportional to the fourth power of diameter', 'Inversely proportional to length', 'Independent of cross-sectional shape', 'Directly proportional to modulus of rigidity only'],
    ['Only at the neutral axis', 'At the extreme fibre from the neutral axis', 'At the centroid of the section', 'Uniformly throughout the section'],
    ['Elastic limit is exceeded', 'The material behaves perfectly plastically', 'Strain hardening begins', 'The load is released completely'],
  ],
}

function pickOptions(seed: number) {
  const base = OPTION_SETS.default[seed % OPTION_SETS.default.length]
  return base.map((text, i) => ({ id: String.fromCharCode(97 + i), text }))
}

function buildExplanation(subjectName: string, chapterName: string, topicName: string) {
  return `This question tests the fundamental concept of ${topicName.toLowerCase()} within ${chapterName} (${subjectName}). Refer to the derivation covered in the chapter notes and the standard GATE/TNPSC reference texts for a step-by-step walkthrough of the governing equations used to arrive at the correct option.`
}

export const questions: Question[] = []

let counter = 1
topics.forEach((topic, tIdx) => {
  const chapter = chapters.find((c) => c.id === topic.chapterId)!
  const subject = subjects.find((s) => s.id === chapter.subjectId)!
  const perTopic = 2 + (tIdx % 2)

  for (let q = 0; q < perTopic; q++) {
    const seed = tIdx * 7 + q
    const type = TYPES[seed % TYPES.length]
    const difficulty = DIFFICULTIES[seed % DIFFICULTIES.length]
    const id = `q-${counter}`
    counter += 1

    const statementBase = `In the context of ${subject.name} - ${chapter.name}, regarding ${topic.name.split(':')[1]?.trim().toLowerCase() ?? topic.name.toLowerCase()}, which of the following statements is correct?`

    const base: Omit<Question, 'type' | 'options' | 'correctOptionIds' | 'numericalAnswer' | 'assertionText' | 'reasonText'> = {
      id,
      courseId: 'course-1',
      subjectId: subject.id,
      chapterId: chapter.id,
      topicId: topic.id,
      difficulty,
      statement: statementBase,
      explanation: buildExplanation(subject.name, chapter.name, topic.name),
      marks: difficulty === 'hard' ? 2 : 1,
      negativeMarks: difficulty === 'hard' ? 2 / 3 : 1 / 3,
      previousYear: seed % 5 === 0 ? { exam: 'GATE', year: 2015 + (seed % 10) } : undefined,
      approvalStatus: 'approved',
      createdBy: 'faculty-1',
      createdAt: '2026-03-01T00:00:00Z',
      tags: [subject.name, chapter.name],
    }

    if (type === 'mcq') {
      const options = pickOptions(seed)
      questions.push({
        ...base,
        type: 'mcq',
        options,
        correctOptionIds: [options[seed % options.length].id],
      })
    } else if (type === 'msq') {
      const options = pickOptions(seed)
      const correctCount = 2
      const correctIds = options.slice(0, correctCount).map((o) => o.id)
      questions.push({
        ...base,
        type: 'msq',
        statement: `${statementBase} (Select all that apply.)`,
        options,
        correctOptionIds: correctIds,
      })
    } else if (type === 'numerical') {
      const value = Number((10 + (seed % 40) * 1.5).toFixed(2))
      questions.push({
        ...base,
        type: 'numerical',
        statement: `A standard problem on ${topic.name.split(':')[0]} requires computation of the governing parameter. Based on the typical boundary conditions discussed in class, calculate the numerical value (rounded to two decimals).`,
        numericalAnswer: { min: value - 0.5, max: value + 0.5, unit: 'units' },
      })
    } else {
      questions.push({
        ...base,
        type: 'assertion-reason',
        statement: 'Assertion (A) and Reason (R) are given below. Choose the correct relationship.',
        assertionText: `Assertion (A): The behaviour described in ${chapter.name} follows the standard theoretical model taught for ${subject.name}.`,
        reasonText: `Reason (R): This is because the underlying assumptions of the theory hold true under the conditions specified in ${topic.name}.`,
        options: [
          { id: 'a', text: 'Both A and R are true, and R is the correct explanation of A' },
          { id: 'b', text: 'Both A and R are true, but R is not the correct explanation of A' },
          { id: 'c', text: 'A is true but R is false' },
          { id: 'd', text: 'A is false but R is true' },
        ],
        correctOptionIds: ['a'],
      })
    }
  }
})

export function getQuestionsByChapter(chapterId: string) {
  return questions.filter((q) => q.chapterId === chapterId)
}
export function getQuestionsByTopic(topicId: string) {
  return questions.filter((q) => q.topicId === topicId)
}
export function getQuestionsBySubject(subjectId: string) {
  return questions.filter((q) => q.subjectId === subjectId)
}
export function getQuestionById(id: string) {
  return questions.find((q) => q.id === id)
}
