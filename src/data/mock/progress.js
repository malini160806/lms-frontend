// Per-student favorites, keyed by student id. Falls back to the
// "student-aarav" demo values when no entry exists for a given id.
// (Subject progress used to live here as a static table too, but every
// screen now computes it live from practiceStore's topicProgress instead,
// so it actually moves when a student completes practice questions.)
export const favoritesByStudent = {
  'student-aarav': [
    { id: 'fav-1', label: "Mohr's Circle Notes", type: 'notes', href: '/app/notes/sub-som/topic-som-1-2' },
    { id: 'fav-2', label: 'SFD & BMD Formulas', type: 'notes', href: '/app/notes/sub-som/topic-som-2-1' },
    { id: 'fav-3', label: 'Mock Test #4 Review', type: 'test', href: '/app/tests' },
  ],
}

export function getFavorites(studentId) {
  return favoritesByStudent[studentId] ?? favoritesByStudent['student-aarav']
}
