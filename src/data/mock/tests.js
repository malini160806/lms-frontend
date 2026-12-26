// Mock test definitions and their own self-contained question pool (kept
// separate from the topic-practice pool in questions.js so a test's section
// structure / marking scheme stays simple to reason about).

export const testQuestions = [
  // --- Section: Civil Engineering (9 questions, 2 marks each, -0.66) ---
  { id: 'tq-1', section: 'civil', type: 'mcq', text: 'The ratio of lateral strain to linear strain within the elastic limit is called the:', options: [{ key: 'A', text: "Young's modulus" }, { key: 'B', text: "Poisson's ratio" }, { key: 'C', text: 'Bulk modulus' }, { key: 'D', text: 'Modulus of rigidity' }], correct: ['B'], explanation: "Poisson's ratio (ν) = lateral strain / longitudinal strain, typically 0.25-0.33 for most structural metals and concrete." },
  { id: 'tq-2', section: 'civil', type: 'mcq', text: 'For a simply supported beam of span L carrying a uniformly distributed load w per unit length, the maximum bending moment is:', options: [{ key: 'A', text: 'wL²/4' }, { key: 'B', text: 'wL²/8' }, { key: 'C', text: 'wL²/12' }, { key: 'D', text: 'wL²/2' }], correct: ['B'], explanation: 'Mmax = wL²/8 occurs at midspan for a simply supported beam under a full-span UDL.' },
  { id: 'tq-3', section: 'civil', type: 'numerical', text: 'A rectangular beam section is 200 mm wide and 400 mm deep. Find its section modulus (in ×10⁶ mm³).', answerRange: [5.2, 5.4], explanation: 'Z = bd²/6 = (200 × 400²)/6 = 5,333,333 mm³ ≈ 5.33 ×10⁶ mm³.' },
  { id: 'tq-4', section: 'civil', type: 'mcq', text: 'In a triangular notch (V-notch) weir, discharge Q is proportional to which power of head H?', options: [{ key: 'A', text: 'H^0.5' }, { key: 'B', text: 'H^1.5' }, { key: 'C', text: 'H^2.5' }, { key: 'D', text: 'H^3' }], correct: ['C'], explanation: 'For a V-notch, Q = (8/15)Cd√(2g) tan(θ/2) H^2.5 - discharge varies as H^2.5.' },
  { id: 'tq-5', section: 'civil', type: 'msq', text: 'Which of the following increase the ultimate bearing capacity of a shallow foundation, per Terzaghi\'s theory?', options: [{ key: 'A', text: 'Increasing foundation depth' }, { key: 'B', text: 'Increasing foundation width (for c-φ soil)' }, { key: 'C', text: 'Decreasing unit weight of soil' }, { key: 'D', text: 'Increasing angle of internal friction φ' }], correct: ['A', 'B', 'D'], explanation: 'Bearing capacity increases with depth (surcharge term), width (for frictional soils), and φ (higher bearing capacity factors); it decreases, not increases, with lower soil unit weight.' },
  { id: 'tq-6', section: 'civil', type: 'mcq', text: 'The permissible value of slump for normal RCC work (as per common practice) is typically in the range of:', options: [{ key: 'A', text: '0-25 mm' }, { key: 'B', text: '25-75 mm' }, { key: 'C', text: '150-200 mm' }, { key: 'D', text: '250-300 mm' }], correct: ['B'], explanation: 'A slump of 25-75 mm is typical for normal reinforced concrete work placed with standard vibration.' },
  { id: 'tq-7', section: 'civil', type: 'mcq', text: 'In surveying, the error due to curvature of the earth is:', options: [{ key: 'A', text: 'Negative and varies as the square of the distance' }, { key: 'B', text: 'Positive and constant' }, { key: 'C', text: 'Negative and constant' }, { key: 'D', text: 'Positive and varies linearly with distance' }], correct: ['A'], explanation: 'Curvature correction Cc = -0.0785 D² (D in km, Cc in m) - it is always negative (makes the staff reading too high) and grows with the square of distance.' },
  { id: 'tq-8', section: 'civil', type: 'numerical', text: 'A soil sample has a void ratio of 0.5. Find its porosity (%). Round to the nearest whole number.', answerRange: [33, 34], explanation: 'n = e/(1+e) = 0.5/1.5 = 0.333 → 33%.' },
  { id: 'tq-9', section: 'civil', type: 'mcq', text: 'The design of flexible pavements is primarily based on:', options: [{ key: 'A', text: 'Elastic theory (layered system)' }, { key: 'B', text: 'Westergaard\'s theory' }, { key: 'C', text: "Plate theory" }, { key: 'D', text: 'Yield line theory' }], correct: ['A'], explanation: 'Flexible pavements are designed using layered elastic theory; Westergaard\'s and plate theories apply to rigid pavements.' },

  // --- Section: General Aptitude (3 questions, 1 mark each, -0.33) ---
  { id: 'tq-10', section: 'aptitude', type: 'mcq', text: "If 'PAPER' is coded as 'QBQFS', how is 'PENCIL' coded?", options: [{ key: 'A', text: 'QFODJM' }, { key: 'B', text: 'QFOCJL' }, { key: 'C', text: 'QDOCJL' }, { key: 'D', text: 'QFOCIK' }], correct: ['A'], explanation: "Each letter is shifted forward by one: P→Q, E→F, N→O, C→D, I→J, L→M, giving QFODJM." },
  { id: 'tq-11', section: 'aptitude', type: 'numerical', text: 'A train 150 m long crosses a platform of 250 m in 20 seconds. Find its speed in m/s.', answerRange: [19.9, 20.1], explanation: 'Total distance = 150 + 250 = 400 m in 20 s → speed = 400/20 = 20 m/s.' },
  { id: 'tq-12', section: 'aptitude', type: 'mcq', text: "Choose the word most nearly OPPOSITE in meaning to 'austere':", options: [{ key: 'A', text: 'Stern' }, { key: 'B', text: 'Lavish' }, { key: 'C', text: 'Simple' }, { key: 'D', text: 'Modest' }], correct: ['B'], explanation: "'Austere' means plain/severe in style; 'lavish' (extravagant) is its opposite." },
]

export function getTestQuestions(sectionKey) {
  return testQuestions.filter((q) => q.section === sectionKey)
}
export function getAllTestQuestions() {
  return testQuestions
}
export function getTestQuestionById(id) {
  return testQuestions.find((q) => q.id === id)
}

function hoursFromNow(h) {
  const d = new Date()
  d.setHours(d.getHours() + h, 0, 0, 0)
  return d.toISOString()
}

export const tests = [
  {
    id: 'test-mock-5',
    title: 'GATE Civil Full Mock Test #5',
    batchId: 'batch-january',
    status: 'upcoming',
    scheduledLabel: 'Tomorrow · 10:00 AM',
    startAt: hoursFromNow(22),
    durationMinutes: 45,
    totalMarks: 27,
    sections: [
      { id: 'civil', name: 'Civil Engineering', marksPerQuestion: 2, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'civil').map((q) => q.id) },
      { id: 'aptitude', name: 'General Aptitude', marksPerQuestion: 1, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'aptitude').map((q) => q.id) },
    ],
  },
  {
    id: 'test-env-live',
    title: 'Environmental Engineering Topic Test',
    batchId: 'batch-january',
    status: 'live',
    scheduledLabel: 'Live now · closes in 2 hours',
    startAt: hoursFromNow(-1),
    durationMinutes: 20,
    totalMarks: 6,
    sections: [
      { id: 'aptitude', name: 'General Aptitude', marksPerQuestion: 1, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'aptitude').map((q) => q.id) },
    ],
  },
  {
    id: 'test-mock-4',
    title: 'GATE Civil Mock Test #4',
    batchId: 'batch-january',
    status: 'completed',
    scheduledLabel: 'Completed · 2 weeks ago',
    durationMinutes: 45,
    totalMarks: 27,
    sections: [
      { id: 'civil', name: 'Civil Engineering', marksPerQuestion: 2, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'civil').map((q) => q.id) },
      { id: 'aptitude', name: 'General Aptitude', marksPerQuestion: 1, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'aptitude').map((q) => q.id) },
    ],
    result: {
      score: 21,
      percentage: 78,
      correct: 9,
      wrong: 2,
      unanswered: 1,
      rank: 9,
      totalStudents: 25,
      accuracy: 81.8,
      timeTakenMinutes: 38,
      sectionBreakdown: [
        { name: 'Civil Engineering', scored: 14, max: 18 },
        { name: 'General Aptitude', scored: 3, max: 3 },
      ],
    },
  },
  {
    id: 'test-mock-3',
    title: 'GATE Civil Mock Test #3',
    batchId: 'batch-january',
    status: 'completed',
    scheduledLabel: 'Completed · 5 weeks ago',
    durationMinutes: 45,
    totalMarks: 27,
    sections: [
      { id: 'civil', name: 'Civil Engineering', marksPerQuestion: 2, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'civil').map((q) => q.id) },
      { id: 'aptitude', name: 'General Aptitude', marksPerQuestion: 1, negativeMarkingFraction: 0.33, questionIds: testQuestions.filter((q) => q.section === 'aptitude').map((q) => q.id) },
    ],
    result: {
      score: 16,
      percentage: 59,
      correct: 7,
      wrong: 4,
      unanswered: 1,
      rank: 15,
      totalStudents: 24,
      accuracy: 63.6,
      timeTakenMinutes: 42,
      sectionBreakdown: [
        { name: 'Civil Engineering', scored: 12, max: 18 },
        { name: 'General Aptitude', scored: 2, max: 3 },
      ],
    },
  },
]

export function getTestById(id) {
  return tests.find((t) => t.id === id)
}
export function getTestsByStatus(status) {
  return tests.filter((t) => t.status === status)
}
export function getQuestionsForTest(test) {
  return test.sections.flatMap((section) =>
    section.questionIds.map((id) => ({
      ...getTestQuestionById(id),
      sectionId: section.id,
      sectionName: section.name,
      marks: section.marksPerQuestion,
      negativeMarks: section.negativeMarkingFraction * section.marksPerQuestion,
    })),
  )
}
