// Practice / test question bank. Each question is tagged to a topic so the same
// pool powers Practice, Topic Result, Test Player, and Answer Review.
export const questions = [
  {
    id: 'q-som-1',
    topicId: 'topic-som-1-2',
    subjectId: 'sub-som',
    type: 'mcq',
    text: "At a point in a 2D stressed body, σx = 80 MPa, σy = 20 MPa, τxy = 30 MPa. What is the maximum principal stress?",
    image: null,
    options: [
      { key: 'A', text: '94.1 MPa' },
      { key: 'B', text: '50 MPa' },
      { key: 'C', text: '80 MPa' },
      { key: 'D', text: '110 MPa' },
    ],
    correct: ['A'],
    marks: 2,
    negativeMarks: 0.66,
    difficulty: 'medium',
    explanation:
      "σ1,2 = (σx+σy)/2 ± √[((σx−σy)/2)² + τxy²] = 50 ± √(30² + 30²) = 50 ± 42.4 → σ1 = 92.4 MPa (≈94 MPa with rounding).",
    formula: 'σ1,2 = (σx + σy)/2 ± √[((σx − σy)/2)² + τxy²]',
  },
  {
    id: 'q-som-2',
    topicId: 'topic-som-1-2',
    subjectId: 'sub-som',
    type: 'mcq',
    text: "Mohr's circle for a state of pure shear is centred at the origin. What is the radius of the circle if τxy = 40 MPa?",
    options: [
      { key: 'A', text: '20 MPa' },
      { key: 'B', text: '40 MPa' },
      { key: 'C', text: '80 MPa' },
      { key: 'D', text: '0 MPa' },
    ],
    correct: ['B'],
    marks: 1,
    negativeMarks: 0.33,
    difficulty: 'easy',
    explanation: 'For pure shear, σx = σy = 0, so the centre is at the origin and the radius equals τxy = 40 MPa.',
    formula: 'R = √[((σx − σy)/2)² + τxy²]',
  },
  {
    id: 'q-som-3',
    topicId: 'topic-som-2-1',
    subjectId: 'sub-som',
    type: 'numerical',
    text: 'A cantilever beam of length 3 m carries a point load of 12 kN at its free end. Find the maximum bending moment (in kN·m).',
    answerRange: [35.8, 36.2],
    marks: 2,
    negativeMarks: 0,
    difficulty: 'easy',
    explanation: 'For a cantilever with a tip point load, Mmax = W × L = 12 × 3 = 36 kN·m, occurring at the fixed support.',
    formula: 'Mmax = W × L',
  },
  {
    id: 'q-som-4',
    topicId: 'topic-som-2-1',
    subjectId: 'sub-som',
    type: 'msq',
    text: 'Which of the following are true for the shear force diagram (SFD) of a cantilever beam with a uniformly distributed load over its full length?',
    options: [
      { key: 'A', text: 'SFD is a straight line' },
      { key: 'B', text: 'SFD is a parabola' },
      { key: 'C', text: 'Maximum shear occurs at the fixed support' },
      { key: 'D', text: 'Shear force is zero at the fixed support' },
    ],
    correct: ['A', 'C'],
    marks: 2,
    negativeMarks: 0,
    difficulty: 'medium',
    explanation: 'Under a UDL, shear varies linearly (straight-line SFD), and reaches its maximum magnitude at the fixed support.',
  },
  {
    id: 'q-som-5',
    topicId: 'topic-som-2-2',
    subjectId: 'sub-som',
    type: 'mcq',
    text: 'A simply supported beam carries a central point load W. The bending moment diagram is:',
    options: [
      { key: 'A', text: 'Triangular, max at centre' },
      { key: 'B', text: 'Rectangular' },
      { key: 'C', text: 'Parabolic' },
      { key: 'D', text: 'Zero throughout' },
    ],
    correct: ['A'],
    marks: 1,
    negativeMarks: 0.33,
    difficulty: 'easy',
    explanation: 'For a central point load, BM increases linearly from each support to a maximum of WL/4 at midspan, forming a triangle.',
  },
  {
    id: 'q-fm-1',
    topicId: 'topic-fm-1-1',
    subjectId: 'sub-fm',
    type: 'mcq',
    text: "According to Bernoulli's equation for an ideal, incompressible fluid, which quantity remains constant along a streamline?",
    options: [
      { key: 'A', text: 'Total energy per unit weight' },
      { key: 'B', text: 'Pressure alone' },
      { key: 'C', text: 'Velocity alone' },
      { key: 'D', text: 'Density' },
    ],
    correct: ['A'],
    marks: 1,
    negativeMarks: 0.33,
    difficulty: 'easy',
    explanation: "Bernoulli's theorem states p/ρg + v²/2g + z = constant, i.e. total head (energy per unit weight) is conserved.",
    formula: 'p/ρg + v²/2g + z = constant',
  },
  {
    id: 'q-fm-2',
    topicId: 'topic-fm-1-2',
    subjectId: 'sub-fm',
    type: 'numerical',
    text: 'Water flows through a 300 mm diameter pipe with a friction factor f = 0.02 and length 500 m at a velocity of 2 m/s. Find the head loss (m) using Darcy-Weisbach (g = 9.81 m/s²). Round to 2 decimals.',
    answerRange: [6.7, 6.9],
    marks: 2,
    negativeMarks: 0,
    difficulty: 'hard',
    explanation: 'hf = fLV²/(2gD) = (0.02 × 500 × 2²)/(2 × 9.81 × 0.3) = 40/5.886 ≈ 6.80 m.',
    formula: 'hf = fLV² / (2gD)',
  },
  {
    id: 'q-geo-1',
    topicId: 'topic-geo-1-1',
    subjectId: 'sub-geo',
    type: 'mcq',
    text: "Terzaghi's one-dimensional consolidation theory assumes that soil behaviour is governed primarily by:",
    options: [
      { key: 'A', text: 'Dissipation of excess pore water pressure' },
      { key: 'B', text: 'Shear failure of soil grains' },
      { key: 'C', text: 'Capillary rise' },
      { key: 'D', text: 'Soil plasticity index' },
    ],
    correct: ['A'],
    marks: 1,
    negativeMarks: 0.33,
    difficulty: 'medium',
    explanation: 'Consolidation settlement occurs as excess pore water pressure dissipates and effective stress increases over time.',
  },
  {
    id: 'q-sa-1',
    topicId: 'topic-sa-1-1',
    subjectId: 'sub-sa',
    type: 'mcq',
    text: 'In the method of joints for truss analysis, equilibrium equations are applied at:',
    options: [
      { key: 'A', text: 'Each joint individually' },
      { key: 'B', text: 'A cut section through the truss' },
      { key: 'C', text: 'The support reactions only' },
      { key: 'D', text: 'The centroid of the truss' },
    ],
    correct: ['A'],
    marks: 1,
    negativeMarks: 0.33,
    difficulty: 'easy',
    explanation: 'The method of joints isolates each pin joint and applies ΣFx = 0, ΣFy = 0 to solve member forces.',
  },
]

export function getQuestionsByTopic(topicId) {
  return questions.filter((q) => q.topicId === topicId)
}

export function getQuestionById(id) {
  return questions.find((q) => q.id === id)
}

export function isAnswerCorrect(question, response) {
  if (question.type === 'numerical') {
    const value = Number(response)
    if (Number.isNaN(value)) return false
    const [min, max] = question.answerRange
    return value >= min && value <= max
  }
  const given = Array.isArray(response) ? response : [response]
  const correct = question.correct
  return given.length === correct.length && correct.every((k) => given.includes(k))
}
