const FIRST_NAMES = ['Arjun', 'Diya', 'Karthik', 'Priya', 'Suresh', 'Lakshmi', 'Vignesh', 'Anitha', 'Bala', 'Deepa']
const LAST_NAMES = ['Kumar', 'Raj', 'Subramaniam', 'Narayanan', 'Pillai', 'Krishnan']

const QUESTION_TOPICS = [
  'Shear Force Diagram',
  'Bending Moment',
  "Mohr's Circle (NAT)",
  "Bernoulli's Equation",
  'Theodolite Traversing',
  'Soil Classification',
  'Truss Determinacy',
  'Flow Through Orifices',
]

export function generateAttempts(testId, count = 12) {
  return Array.from({ length: count }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length]
    const last = LAST_NAMES[(i + 2) % LAST_NAMES.length]
    return {
      id: `${testId}-attempt-${i}`,
      studentName: `${first} ${last}`,
      score: Math.round(10 + Math.random() * 17),
      timeTakenMinutes: Math.round(25 + Math.random() * 18),
      voided: false,
      voidReason: i === count - 1 ? 'Multiple tab switches' : null,
    }
  })
}

// testId isn't used for the calculation itself, but accepting it keeps this
// generator's call site an honest useMemo dependency (regenerate per test).
export function generateQuestionAccuracy(testId, count = 8) {
  return Array.from({ length: count }, (_, i) => ({
    question: `Q${String(i + 1).padStart(2, '0')}`,
    topic: QUESTION_TOPICS[i % QUESTION_TOPICS.length],
    accuracy: Math.round(35 + Math.random() * 60),
  }))
}

export function generateTestSummary(testId) {
  return {
    totalAttempts: 184,
    batchParticipationPercent: 92,
    passMark: 40,
    overallAccuracyPercent: 71.5,
    avgTimeMinutes: 148,
    tabSwitchViolations: 2,
  }
}
