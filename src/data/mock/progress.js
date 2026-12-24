// Per-student subject progress and favorites, keyed by student id. Falls back to the
// "student-aarav" demo values when no entry exists for a given id.
export const subjectProgressByStudent = {
  'student-aarav': [
    { subjectId: 'sub-som', name: 'Strength of Materials', percent: 78 },
    { subjectId: 'sub-sa', name: 'Structural Analysis', percent: 64 },
    { subjectId: 'sub-fm', name: 'Fluid Mechanics', percent: 52 },
    { subjectId: 'sub-sur', name: 'Surveying', percent: 45 },
    { subjectId: 'sub-geo', name: 'Geotechnical Engineering', percent: 30 },
  ],
}

export const favoritesByStudent = {
  'student-aarav': [
    { id: 'fav-1', label: "Mohr's Circle Notes", type: 'notes', href: '/app/notes/sub-som/topic-som-1-2' },
    { id: 'fav-2', label: 'SFD & BMD Formulas', type: 'notes', href: '/app/notes/sub-som/topic-som-2-1' },
    { id: 'fav-3', label: 'Mock Test #4 Review', type: 'test', href: '/app/tests' },
  ],
}

export function getSubjectProgress(studentId) {
  return subjectProgressByStudent[studentId] ?? subjectProgressByStudent['student-aarav']
}

export function getFavorites(studentId) {
  return favoritesByStudent[studentId] ?? favoritesByStudent['student-aarav']
}
