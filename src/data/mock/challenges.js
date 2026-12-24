export const dailyChallengeQuestions = [
  { id: 'dc-1', type: 'mcq', text: "At a point, σx = 60 MPa, σy = 20 MPa, τxy = 0. What is the maximum shear stress?", options: [{ key: 'A', text: '20 MPa' }, { key: 'B', text: '40 MPa' }, { key: 'C', text: '60 MPa' }, { key: 'D', text: '80 MPa' }], correct: ['A'], explanation: 'τmax = (σx − σy)/2 = (60 − 20)/2 = 20 MPa when τxy = 0.' },
  { id: 'dc-2', type: 'mcq', text: "On the principal plane, the shear stress is always:", options: [{ key: 'A', text: 'Maximum' }, { key: 'B', text: 'Zero' }, { key: 'C', text: 'Equal to σx' }, { key: 'D', text: 'Negative' }], correct: ['B'], explanation: 'By definition, principal planes carry zero shear stress - only normal stress acts on them.' },
  { id: 'dc-3', type: 'numerical', text: 'σx = 50 MPa, σy = 10 MPa, τxy = 0. Find the maximum principal stress (MPa).', answerRange: [49.5, 50.5], explanation: 'With τxy = 0, σx and σy are already the principal stresses; the larger one, 50 MPa, is σ1.' },
  { id: 'dc-4', type: 'msq', text: "Which statements about Mohr's circle are correct?", options: [{ key: 'A', text: 'Its centre lies on the σ-axis' }, { key: 'B', text: 'Radius equals maximum shear stress' }, { key: 'C', text: 'A diameter end represents a principal stress' }, { key: 'D', text: 'It only applies to 3D stress states' }], correct: ['A', 'B', 'C'], explanation: "Mohr's circle for 2D stress is centred on the σ-axis, its radius is τmax, and the two points where it crosses the σ-axis are the principal stresses." },
  { id: 'dc-5', type: 'mcq', text: 'The angle between the plane of maximum shear and the principal plane is:', options: [{ key: 'A', text: '0°' }, { key: 'B', text: '30°' }, { key: 'C', text: '45°' }, { key: 'D', text: '90°' }], correct: ['C'], explanation: 'Planes of maximum shear are always oriented at 45° to the principal planes.' },
]

export const challengeHistory = [
  { date: '2026-12-23', title: 'Soil Consolidation Basics', completed: true, score: 100 },
  { date: '2026-12-22', title: 'Darcy-Weisbach Equation', completed: true, score: 80 },
  { date: '2026-12-21', title: 'Truss Method of Joints', completed: true, score: 60 },
  { date: '2026-12-20', title: 'Flexible Pavement Design', completed: false, score: 0 },
  { date: '2026-12-19', title: "Bernoulli's Equation", completed: true, score: 100 },
  { date: '2026-12-18', title: 'Reduced Levels in Surveying', completed: true, score: 80 },
  { date: '2026-12-17', title: 'Fixed End Moments', completed: true, score: 100 },
]
