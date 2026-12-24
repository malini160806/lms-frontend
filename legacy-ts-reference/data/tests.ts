import type { Test, TestAttempt } from '@/types'
import { chapters, subjects } from './courses'
import { getQuestionsByChapter, getQuestionsBySubject, questions } from './questions'

function pickQuestions(ids: string[], count: number) {
  return ids.slice(0, count)
}

export const tests: Test[] = []

// Full-length mock tests (GATE-style pattern)
for (let i = 1; i <= 3; i++) {
  const allIds = questions.map((q) => q.id)
  const start = (i - 1) * 40
  const qIds = pickQuestions(allIds.slice(start, start + 40), 40)
  tests.push({
    id: `test-full-${i}`,
    title: `GATE CE Full Length Mock Test ${i}`,
    description: 'Full syllabus mock test simulating the actual GATE Civil Engineering examination pattern.',
    type: 'full-length',
    courseId: 'course-1',
    batchIds: ['batch-1', 'batch-2'],
    durationMinutes: 180,
    totalMarks: qIds.length,
    sections: [{ id: `test-full-${i}-sec-1`, name: 'General Section', questionIds: qIds }],
    positiveMarksDefault: 1,
    negativeMarksDefault: 1 / 3,
    attemptLimit: 2,
    startAt: '2026-11-01T00:00:00Z',
    endAt: '2027-02-01T00:00:00Z',
    resultVisibility: 'immediate',
    answerVisibility: 'immediate',
    status: 'published',
    difficulty: 'mixed',
  })
}

// Subject-wise tests
subjects.forEach((subject, idx) => {
  if (idx >= 6) return
  const qIds = getQuestionsBySubject(subject.id).map((q) => q.id).slice(0, 15)
  if (qIds.length === 0) return
  tests.push({
    id: `test-subject-${subject.id}`,
    title: `${subject.name} - Subject Test`,
    description: `Subject-level assessment covering all chapters of ${subject.name}.`,
    type: 'subject',
    courseId: 'course-1',
    batchIds: ['batch-1', 'batch-2', 'batch-3'],
    subjectId: subject.id,
    durationMinutes: 45,
    totalMarks: qIds.length,
    sections: [{ id: `test-subject-${subject.id}-sec-1`, name: subject.name, questionIds: qIds }],
    positiveMarksDefault: 1,
    negativeMarksDefault: 1 / 3,
    attemptLimit: 3,
    startAt: '2026-10-01T00:00:00Z',
    endAt: '2027-03-01T00:00:00Z',
    resultVisibility: 'immediate',
    answerVisibility: 'immediate',
    status: 'published',
    difficulty: 'medium',
  })
})

// Chapter tests
chapters.slice(0, 3).forEach((chapter) => {
  const qIds = getQuestionsByChapter(chapter.id).map((q) => q.id)
  if (qIds.length === 0) return
  tests.push({
    id: `test-chapter-${chapter.id}`,
    title: `${chapter.name} - Chapter Test`,
    description: `Quick assessment to test your understanding of ${chapter.name}.`,
    type: 'chapter',
    courseId: 'course-1',
    batchIds: ['batch-1', 'batch-2'],
    chapterId: chapter.id,
    durationMinutes: 20,
    totalMarks: qIds.length,
    sections: [{ id: `test-chapter-${chapter.id}-sec-1`, name: chapter.name, questionIds: qIds }],
    positiveMarksDefault: 1,
    negativeMarksDefault: 1 / 3,
    attemptLimit: 5,
    startAt: '2026-09-01T00:00:00Z',
    endAt: '2027-04-01T00:00:00Z',
    resultVisibility: 'immediate',
    answerVisibility: 'immediate',
    status: 'published',
    difficulty: 'easy',
  })
})

// Previous year papers
tests.push({
  id: 'test-pyq-2024',
  title: 'GATE CE 2024 - Previous Year Paper',
  description: 'Official previous year question paper pattern for practice.',
  type: 'previous-year',
  courseId: 'course-4',
  batchIds: ['batch-5'],
  durationMinutes: 180,
  totalMarks: 30,
  sections: [{ id: 'test-pyq-2024-sec-1', name: 'Full Paper', questionIds: questions.slice(0, 30).map((q) => q.id) }],
  positiveMarksDefault: 1,
  negativeMarksDefault: 1 / 3,
  attemptLimit: 2,
  startAt: '2026-06-01T00:00:00Z',
  endAt: '2027-06-01T00:00:00Z',
  resultVisibility: 'immediate',
  answerVisibility: 'immediate',
  status: 'published',
  difficulty: 'hard',
})

tests.push({
  id: 'test-pyq-2023',
  title: 'GATE CE 2023 - Previous Year Paper',
  description: 'Official previous year question paper pattern for practice.',
  type: 'previous-year',
  courseId: 'course-4',
  batchIds: ['batch-5'],
  durationMinutes: 180,
  totalMarks: 30,
  sections: [{ id: 'test-pyq-2023-sec-1', name: 'Full Paper', questionIds: questions.slice(30, 60).map((q) => q.id) }],
  positiveMarksDefault: 1,
  negativeMarksDefault: 1 / 3,
  attemptLimit: 2,
  startAt: '2026-06-01T00:00:00Z',
  endAt: '2027-06-01T00:00:00Z',
  resultVisibility: 'immediate',
  answerVisibility: 'immediate',
  status: 'published',
  difficulty: 'hard',
})

export const testAttempts: TestAttempt[] = []

export function getTestById(id: string) {
  return tests.find((t) => t.id === id)
}
export function getAllQuestionIdsForTest(test: Test) {
  return test.sections.flatMap((s) => s.questionIds)
}
