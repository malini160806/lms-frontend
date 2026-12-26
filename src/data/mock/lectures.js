export const lectureModules = [
  {
    id: 'mod-1',
    name: 'Strength of Materials - Unit 2',
    handout: { title: 'SFD & BMD Formula Sheet', sizeLabel: '1.8 MB' },
    lectures: [
      { id: 'lec-1', title: 'Shear Force & Bending Moment - Concepts', durationMinutes: 42, completed: true },
      { id: 'lec-2', title: 'Cantilever Beam Problems (Worked Examples)', durationMinutes: 35, completed: true },
      { id: 'lec-3', title: 'Simply Supported Beam - UDL & Point Loads', durationMinutes: 38, completed: false },
    ],
  },
  {
    id: 'mod-2',
    name: 'Fluid Mechanics - Unit 1',
    handout: { title: 'Bernoulli & Pipe Flow Formula Sheet', sizeLabel: '1.2 MB' },
    lectures: [
      { id: 'lec-4', title: "Bernoulli's Equation Derivation", durationMinutes: 45, completed: false },
      { id: 'lec-5', title: 'Flow Through Pipes - Darcy-Weisbach', durationMinutes: 40, completed: false },
    ],
  },
]

export const assignments = [
  {
    id: 'asg-1',
    lectureId: 'lec-2',
    title: 'Cantilever Beam Problem Set',
    description: 'Solve the 5 attached cantilever beam problems and submit scanned/photographed working with final SFD/BMD sketches.',
    dueDate: '2026-12-28',
    status: 'pending',
    submittedFile: null,
    feedback: null,
  },
  {
    id: 'asg-2',
    lectureId: 'lec-1',
    title: 'SFD & BMD Practice Sheet',
    description: 'Complete the practice sheet covering shear force and bending moment diagrams for 3 standard beam loadings.',
    dueDate: '2026-12-18',
    status: 'reviewed',
    submittedFile: 'sfd_bmd_practice_arjun.pdf',
    feedback: 'Good work overall - revisit Q4, the UDL reaction calculation has a sign error.',
  },
  {
    id: 'asg-3',
    lectureId: 'lec-4',
    title: "Bernoulli's Theorem Application Problems",
    description: 'Apply the energy equation to the three pipe-flow scenarios described in the lecture notes.',
    dueDate: '2026-12-15',
    status: 'resubmit',
    submittedFile: 'bernoulli_hw_arjun.pdf',
    feedback: 'Please recheck your velocity head calculation in Q2 and resubmit.',
  },
]

export function getAssignmentsByStatus(status) {
  return assignments.filter((a) => a.status === status)
}
