export const dailyChallenge = {
  title: 'Principal Stresses & Mohr\'s Circle',
  questionCount: 5,
  attemptsLeft: 2,
  xpBonus: 25,
  expiresAt: () => {
    const d = new Date()
    d.setHours(23, 59, 59, 0)
    return d.toISOString()
  },
}

export const continueStudying = {
  subjectName: 'Strength of Materials',
  unitLabel: 'Unit 3',
  topicName: 'Shear Force & Bending Moment Diagrams',
  subtopicLabel: 'Subtopic 3.2',
  notesProgressPercent: 67,
  minutesLeft: 12,
  topicId: 'topic-som-2-1',
  subjectId: 'sub-som',
}

export const upcomingTest = {
  id: 'test-mock-5',
  title: 'GATE Civil Full Mock Test #5',
  scheduledLabel: 'Tomorrow · 10:00 AM',
  questionCount: 65,
  durationMinutes: 180,
  totalMarks: 100,
}

export const weeklyStudyHours = [
  { day: 'Mon', hours: 2.1 },
  { day: 'Tue', hours: 2.8 },
  { day: 'Wed', hours: 1.9 },
  { day: 'Thu', hours: 3.2 },
  { day: 'Fri', hours: 2.6 },
  { day: 'Sat', hours: 3.4 },
  { day: 'Sun', hours: 2.5 },
]

export const batchRank = {
  rank: 14,
  totalStudents: 142,
  accuracyPercent: 81.4,
}

export const mainTopicMastery = {
  subjectName: 'Strength of Materials',
  topicsMastered: 14,
  totalTopics: 21,
  percent: 68,
}
