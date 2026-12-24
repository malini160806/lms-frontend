import type {
  BookmarkItem,
  ChallengeAttempt,
  ChatMessage,
  DailyChallenge,
  FeedbackItem,
  LeaderboardEntry,
  Notification,
} from '@/types'
import { questions } from './questions'
import { students } from './users'

function dateOffset(daysAgo: number) {
  const d = new Date('2026-12-22T09:00:00Z')
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

// 60 days (~2 months) of daily challenges, ending today (the only one still 'live').
export const dailyChallenges: DailyChallenge[] = Array.from({ length: 60 }, (_, i) => {
  const daysAgo = 59 - i
  const pool = [...questions, ...questions]
  const start = (i * 5) % questions.length
  const qIds = pool.slice(start, start + 5).map((q) => q.id)
  return {
    id: `challenge-${i + 1}`,
    date: dateOffset(daysAgo).slice(0, 10),
    title: `Daily Challenge - ${new Date(dateOffset(daysAgo)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
    questionIds: qIds,
    durationMinutes: 10,
    courseIds: ['course-1', 'course-2', 'course-3', 'course-4'],
    batchIds: ['batch-1', 'batch-2', 'batch-3', 'batch-4', 'batch-5'],
    status: daysAgo === 0 ? 'live' : 'ended',
  }
})

export const challengeAttempts: ChallengeAttempt[] = []
const pastChallenges = dailyChallenges.slice(0, dailyChallenges.length - 1)

// Other students: sporadic participation across the full 2-month history.
students.slice(1, 16).forEach((student, sIdx) => {
  pastChallenges.forEach((challenge, cIdx) => {
    if ((sIdx + cIdx) % 3 === 0) return
    const correct = 2 + ((sIdx + cIdx) % 4)
    challengeAttempts.push({
      id: `catt-${student.id}-${challenge.id}`,
      challengeId: challenge.id,
      studentId: student.id,
      score: correct,
      maxScore: 5,
      correctCount: correct,
      timeTakenSeconds: 300 + ((sIdx * 17 + cIdx * 11) % 250),
      rank: 0,
      completedAt: challenge.date,
    })
  })
})

// student-1 (the demo account): a 16-day current streak plus sporadic participation
// in the earlier weeks, with scores that improve as the streak builds - consistent
// with their 16-day studyStreak and the general "2 months in" improvement story.
const STUDENT1_STREAK = 16
pastChallenges.forEach((challenge, cIdx) => {
  const inStreak = cIdx >= pastChallenges.length - STUDENT1_STREAK
  const attemptedEarlier = !inStreak && cIdx % 3 !== 0
  if (!inStreak && !attemptedEarlier) return
  const correct = inStreak ? 4 + (cIdx % 2) : 2 + (cIdx % 3)
  challengeAttempts.push({
    id: `catt-student-1-${challenge.id}`,
    challengeId: challenge.id,
    studentId: 'student-1',
    score: correct,
    maxScore: 5,
    correctCount: correct,
    timeTakenSeconds: 280 + (cIdx % 5) * 20,
    rank: 0,
    completedAt: challenge.date,
  })
})

// assign ranks per challenge
dailyChallenges.forEach((challenge) => {
  const attempts = challengeAttempts
    .filter((a) => a.challengeId === challenge.id)
    .sort((a, b) => b.score - a.score || a.timeTakenSeconds - b.timeTakenSeconds)
  attempts.forEach((a, idx) => {
    a.rank = idx + 1
  })
})

export const leaderboardEntries: Record<string, LeaderboardEntry[]> = {
  daily: students.slice(0, 10).map((s, i) => ({
    rank: i + 1,
    studentId: s.id,
    studentName: s.name,
    score: 95 - i * 4,
    accuracy: 92 - i * 2,
    rankMovement: (i % 3) - 1,
  })),
  weekly: students.slice(0, 10).map((s, i) => ({
    rank: i + 1,
    studentId: s.id,
    studentName: s.name,
    score: 620 - i * 22,
    accuracy: 88 - i,
    rankMovement: (i % 5) - 2,
  })),
  monthly: students.slice(0, 10).map((s, i) => ({
    rank: i + 1,
    studentId: s.id,
    studentName: s.name,
    score: 2400 - i * 80,
    accuracy: 85 - i,
    rankMovement: (i % 4) - 1,
  })),
  course: students.slice(0, 10).map((s, i) => ({
    rank: i + 1,
    studentId: s.id,
    studentName: s.name,
    score: 1800 - i * 60,
    accuracy: 90 - i,
    rankMovement: (i % 3) - 1,
  })),
  batch: students.slice(0, 8).map((s, i) => ({
    rank: i + 1,
    studentId: s.id,
    studentName: s.name,
    score: 540 - i * 25,
    accuracy: 87 - i,
    rankMovement: (i % 3) - 1,
  })),
}

export const bookmarks: BookmarkItem[] = [
  { id: 'bm-1', studentId: 'student-1', type: 'question', refId: 'q-3', title: 'Stress and Strain - Concept Question', subjectId: 'subj-1', createdAt: dateOffset(4) },
  { id: 'bm-2', studentId: 'student-1', type: 'formula', refId: 'material-subj-1-ch-1-tp-1', title: 'Governing relationship - Stress Strain', subjectId: 'subj-1', createdAt: dateOffset(3) },
  { id: 'bm-3', studentId: 'student-1', type: 'page', refId: 'material-subj-3-ch-1-tp-1', title: 'Determinacy and Stability - Fundamentals', subjectId: 'subj-3', createdAt: dateOffset(2) },
  { id: 'bm-4', studentId: 'student-1', type: 'question', refId: 'q-45', title: 'Soil Classification - Numerical', subjectId: 'subj-2', createdAt: dateOffset(1) },
  { id: 'bm-5', studentId: 'student-1', type: 'note', refId: 'material-subj-9-ch-1-tp-1', title: 'Working Stress Method - Notes', subjectId: 'subj-9', createdAt: dateOffset(6) },
  { id: 'bm-6', studentId: 'student-1', type: 'question', refId: 'q-10', title: 'Torsion of Shafts - Numerical', subjectId: 'subj-1', createdAt: dateOffset(11) },
  { id: 'bm-7', studentId: 'student-1', type: 'formula', refId: 'material-subj-2-ch-1-tp-1', title: 'Soil Classification - Key Formula', subjectId: 'subj-2', createdAt: dateOffset(17) },
  { id: 'bm-8', studentId: 'student-1', type: 'page', refId: 'material-subj-5-ch-1-tp-1', title: 'Fluid Properties and Statics - Fundamentals', subjectId: 'subj-5', createdAt: dateOffset(24) },
  { id: 'bm-9', studentId: 'student-1', type: 'question', refId: 'q-60', title: 'Moment Distribution Method - Concept Question', subjectId: 'subj-3', createdAt: dateOffset(28) },
  { id: 'bm-10', studentId: 'student-1', type: 'note', refId: 'material-subj-4-ch-1-tp-1', title: 'Cement and Concrete - Notes', subjectId: 'subj-4', createdAt: dateOffset(33) },
  { id: 'bm-11', studentId: 'student-1', type: 'formula', refId: 'material-subj-6-ch-1-tp-1', title: 'Water Demand and Quality - Key Formula', subjectId: 'subj-6', createdAt: dateOffset(39) },
  { id: 'bm-12', studentId: 'student-1', type: 'question', refId: 'q-120', title: 'Pavement Design - Numerical', subjectId: 'subj-7', createdAt: dateOffset(44) },
  { id: 'bm-13', studentId: 'student-1', type: 'page', refId: 'material-subj-8-ch-1-tp-1', title: 'Chain and Compass Surveying - Fundamentals', subjectId: 'subj-8', createdAt: dateOffset(51) },
  { id: 'bm-14', studentId: 'student-1', type: 'question', refId: 'q-180', title: 'Working Stress Method - Concept Question', subjectId: 'subj-9', createdAt: dateOffset(57) },
]

export const chatMessages: ChatMessage[] = [
  // --- batch-1 (GATE CE 2026 - Morning Batch): ~2 months of conversation ---
  { id: 'msg-1', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Welcome to GATE CE 2026 Morning Batch! Please complete the Strength of Materials chapter by this weekend.', createdAt: dateOffset(60), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-2', batchId: 'batch-1', senderId: 'student-1', senderName: 'Arun Kumar', senderRole: 'student', text: 'Sir, will the chapter test be available after completing all topics?', createdAt: dateOffset(59), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-3', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Yes Arun, the chapter test unlocks automatically once all topics are marked complete.', createdAt: dateOffset(59), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-2' },
  { id: 'msg-4', batchId: 'batch-1', senderId: 'student-9', senderName: 'Imran Kumar', senderRole: 'student', text: 'Can someone share notes on Moment Distribution Method? Finding it tough.', createdAt: dateOffset(52), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-5', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Imran, refer to the Structural Analysis chapter notes, section on Moment Distribution Method. I will also take a doubt session this Friday.', createdAt: dateOffset(52), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-6', batchId: 'batch-1', senderId: 'student-17', senderName: 'Osman Kumar', senderRole: 'student', text: 'Daily challenge today was tough!', createdAt: dateOffset(48), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-7', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Great effort this week everyone - average accuracy on the Geotechnical subject test was 68%. Keep revising the compaction curves.', createdAt: dateOffset(41), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-8', batchId: 'batch-1', senderId: 'student-1', senderName: 'Arun Kumar', senderRole: 'student', text: 'Sir, is the previous year 2023 paper based on the old GATE pattern or the new one?', createdAt: dateOffset(40), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-9', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'It follows the current GATE CE pattern, Arun - good practice before attempting newer mocks.', createdAt: dateOffset(40), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-8' },
  { id: 'msg-10', batchId: 'batch-1', senderId: 'student-21', senderName: 'Pavithra Pillai', senderRole: 'student', text: 'Does anyone have a good trick for remembering the sign conventions in Shear Force diagrams?', createdAt: dateOffset(35), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-11', batchId: 'batch-1', senderId: 'student-1', senderName: 'Arun Kumar', senderRole: 'student', text: 'I just draw the beam and mark the convention arrows every time before starting - helped me a lot.', createdAt: dateOffset(35), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-10' },
  { id: 'msg-12', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Reminder: GATE CE Full Length Mock Test 1 opens this weekend. Attempt it under full timed conditions.', createdAt: dateOffset(25), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-13', batchId: 'batch-1', senderId: 'student-9', senderName: 'Imran Kumar', senderRole: 'student', text: 'Scored decently on the full mock, but ran out of time in the last section.', createdAt: dateOffset(23), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-14', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Time management will improve with practice, Imran - try solving numericals before theory-heavy questions next time.', createdAt: dateOffset(23), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-13' },
  { id: 'msg-15', batchId: 'batch-1', senderId: 'student-17', senderName: 'Osman Kumar', senderRole: 'student', text: 'The new Steel Structures chapter notes are really detailed, thank you sir!', createdAt: dateOffset(16), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-16', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Glad it helped, Osman. Steel Structures carries good weightage in GATE - prioritize bolted and welded connections.', createdAt: dateOffset(16), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-17', batchId: 'batch-1', senderId: 'student-21', senderName: 'Pavithra Pillai', senderRole: 'student', text: 'Our batch rank on the daily challenge leaderboard has been improving a lot this month!', createdAt: dateOffset(9), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-18', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Proud of the consistency everyone is showing. Keep the streaks going into the final stretch before GATE 2026!', createdAt: dateOffset(5), isPinned: true, isDeleted: false, isFlagged: false },
  { id: 'msg-19', batchId: 'batch-1', senderId: 'student-1', senderName: 'Arun Kumar', senderRole: 'student', text: 'Sir, will the chapter test be available after completing all topics?', createdAt: dateOffset(2), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-20', batchId: 'batch-1', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Yes Arun, the chapter test unlocks automatically once all topics are marked complete.', createdAt: dateOffset(2), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-19' },

  // --- batch-4 (TRB Polytechnic Batch) ---
  { id: 'msg-21', batchId: 'batch-4', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Welcome to the TRB Polytechnic Lecturer batch! We will emphasize teaching-oriented concepts alongside problem solving.', createdAt: dateOffset(58), isPinned: true, isDeleted: false, isFlagged: false },
  { id: 'msg-22', batchId: 'batch-4', senderId: 'student-4', senderName: 'Priya Narayanan', senderRole: 'student', text: 'Sir, will there be separate notes for the TRB syllabus or the same GATE notes?', createdAt: dateOffset(50), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-23', batchId: 'batch-4', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Same core notes, Priya, but I will highlight the extra pedagogy-related topics separately in class.', createdAt: dateOffset(50), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-22' },
  { id: 'msg-24', batchId: 'batch-4', senderId: 'student-19', senderName: 'Manoj Subramaniam', senderRole: 'student', text: 'The TRB Polytechnic batch test was tougher than I expected, especially the applied problems.', createdAt: dateOffset(30), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-25', batchId: 'batch-4', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'That is expected, Manoj - TRB questions test applied understanding more than GATE. Keep practicing numericals.', createdAt: dateOffset(30), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-26', batchId: 'batch-4', senderId: 'student-24', senderName: 'Sangeetha Murthy', senderRole: 'student', text: 'Could we get a doubt session before the next subject test, sir?', createdAt: dateOffset(14), isPinned: false, isDeleted: false, isFlagged: false },
  { id: 'msg-27', batchId: 'batch-4', senderId: 'faculty-1', senderName: 'Dr. Ramesh Chandran', senderRole: 'faculty', text: 'Sure, I will schedule one this week and post the link here.', createdAt: dateOffset(14), isPinned: false, isDeleted: false, isFlagged: false, replyToId: 'msg-26' },
  { id: 'msg-28', batchId: 'batch-4', senderId: 'student-4', senderName: 'Priya Narayanan', senderRole: 'student', text: 'Thank you sir, the doubt session really helped clarify the RCC design steps.', createdAt: dateOffset(3), isPinned: false, isDeleted: false, isFlagged: false },
]

export const notifications: Notification[] = [
  { id: 'notif-1', userId: 'student-1', type: 'course-announcement', title: 'New chapter released', message: 'Steel Structures - Design of Beams is now available.', isRead: false, createdAt: dateOffset(0), linkTo: '/student/courses/course-1/syllabus' },
  { id: 'notif-2', userId: 'student-1', type: 'upcoming-test', title: 'Upcoming test reminder', message: 'GATE CE Full Length Mock Test 2 starts tomorrow.', isRead: false, createdAt: dateOffset(0) },
  { id: 'notif-3', userId: 'student-1', type: 'test-result', title: 'Result published', message: 'Your result for GATE CE 2024 Previous Year Paper is now available.', isRead: true, createdAt: dateOffset(2) },
  { id: 'notif-4', userId: 'student-1', type: 'daily-challenge', title: 'Daily challenge reminder', message: "Today's daily challenge is live. Keep your streak going!", isRead: false, createdAt: dateOffset(0) },
  { id: 'notif-5', userId: 'student-1', type: 'faculty-announcement', title: 'Doubt session scheduled', message: 'Dr. Ramesh Chandran scheduled a doubt session this Friday at 6 PM.', isRead: true, createdAt: dateOffset(4) },
  { id: 'notif-6', userId: 'student-1', type: 'feedback-response', title: 'Feedback resolved', message: 'Your reported issue on Question #45 has been reviewed and resolved.', isRead: true, createdAt: dateOffset(6) },
  { id: 'notif-7', userId: 'student-1', type: 'study-material', title: 'Notes updated', message: 'Notes for Fluid Kinematics have been revised with additional solved examples.', isRead: true, createdAt: dateOffset(8) },
  { id: 'notif-8', userId: 'student-1', type: 'daily-challenge', title: 'Streak milestone', message: 'Congratulations! You reached a 16-day study streak.', isRead: true, createdAt: dateOffset(9) },
  { id: 'notif-9', userId: 'student-1', type: 'upcoming-test', title: 'Subject test available', message: 'Fluid Mechanics - Subject Test is now open.', isRead: true, createdAt: dateOffset(10) },
  { id: 'notif-10', userId: 'student-1', type: 'test-result', title: 'Result published', message: 'Your result for GATE CE Full Length Mock Test 2 is now available.', isRead: true, createdAt: dateOffset(14) },
  { id: 'notif-11', userId: 'student-1', type: 'course-announcement', title: 'Validity extended', message: 'Your course validity for GATE CE 2026 has been extended by 30 days.', isRead: true, createdAt: dateOffset(16) },
  { id: 'notif-12', userId: 'student-1', type: 'upcoming-test', title: 'Subject test available', message: 'Building Materials and Construction - Subject Test is now open.', isRead: true, createdAt: dateOffset(18) },
  { id: 'notif-13', userId: 'student-1', type: 'faculty-announcement', title: 'Batch announcement', message: 'Dr. Ramesh Chandran posted an update in GATE CE 2026 - Morning Batch chat.', isRead: true, createdAt: dateOffset(23) },
  { id: 'notif-14', userId: 'student-1', type: 'study-material', title: 'Notes updated', message: 'Notes for Moment Distribution Method have been revised with additional solved examples.', isRead: true, createdAt: dateOffset(26) },
  { id: 'notif-15', userId: 'student-1', type: 'test-result', title: 'Result published', message: 'Your result for GATE CE Full Length Mock Test 1 is now available.', isRead: true, createdAt: dateOffset(24) },
  { id: 'notif-16', userId: 'student-1', type: 'upcoming-test', title: 'Subject test available', message: 'Structural Analysis - Subject Test is now open.', isRead: true, createdAt: dateOffset(29) },
  { id: 'notif-17', userId: 'student-1', type: 'test-result', title: 'Result published', message: 'Your result for GATE CE 2023 Previous Year Paper is now available.', isRead: true, createdAt: dateOffset(40) },
  { id: 'notif-18', userId: 'student-1', type: 'upcoming-test', title: 'Subject test available', message: 'Geotechnical Engineering - Subject Test is now open.', isRead: true, createdAt: dateOffset(34) },
  { id: 'notif-19', userId: 'student-1', type: 'course-announcement', title: 'Welcome to C³ One Platform', message: 'Your GATE Civil Engineering 2026 course is now active. Start with the Strength of Materials chapter.', isRead: true, createdAt: dateOffset(60) },
  { id: 'notif-20', userId: 'student-1', type: 'daily-challenge', title: 'Streak milestone', message: 'Congratulations! You reached a 7-day study streak.', isRead: true, createdAt: dateOffset(52) },
]

export const feedbackItems: FeedbackItem[] = [
  { id: 'fb-1', studentId: 'student-1', studentName: 'Arun Kumar', category: 'incorrect-answer', subject: 'Strength of Materials', message: 'The marked correct answer for Q3 seems inconsistent with the explanation provided.', relatedRefId: 'q-3', priority: 'high', status: 'resolved', assignedFacultyId: 'faculty-1', response: 'Thank you for reporting. The explanation has been corrected to match the marked option.', createdAt: dateOffset(6), resolvedAt: dateOffset(4) },
  { id: 'fb-2', studentId: 'student-2', studentName: 'Divya Raj', category: 'missing-content', subject: 'Surveying', message: 'Video lecture missing for Theodolite Surveying topic.', priority: 'medium', status: 'in-progress', assignedFacultyId: 'faculty-4', createdAt: dateOffset(5) },
  { id: 'fb-3', studentId: 'student-3', studentName: 'Karthik Subramaniam', category: 'technical-issue', subject: 'Platform', message: 'Timer froze during the mock test attempt and did not auto-submit at zero.', priority: 'high', status: 'open', createdAt: dateOffset(2) },
  { id: 'fb-4', studentId: 'student-4', studentName: 'Priya Narayanan', category: 'incorrect-solution', subject: 'Geotechnical Engineering', message: 'The solution steps for the numerical in Compaction and Consolidation skip a unit conversion step.', priority: 'medium', status: 'open', createdAt: dateOffset(1) },
  { id: 'fb-5', studentId: 'student-5', studentName: 'Suresh Pillai', category: 'general', subject: 'Platform', message: 'Would be great to have a dark mode for the exam interface.', priority: 'low', status: 'resolved', response: 'Dark mode is now available platform-wide including the examination interface.', createdAt: dateOffset(20), resolvedAt: dateOffset(18) },
  { id: 'fb-6', studentId: 'student-1', studentName: 'Arun Kumar', category: 'missing-content', subject: 'Fluid Mechanics', message: 'Could we get a solved-example video for Flow Through Pipes? The text explanation is a bit dense.', priority: 'low', status: 'resolved', assignedFacultyId: 'faculty-2', response: 'Added a worked example video to the chapter - check the Study Content section.', createdAt: dateOffset(27), resolvedAt: dateOffset(24) },
  { id: 'fb-7', studentId: 'student-1', studentName: 'Arun Kumar', category: 'incorrect-solution', subject: 'Structural Analysis', message: 'The solution for the Moment Distribution Method example seems to use a different support condition than stated in the problem.', relatedRefId: 'q-60', priority: 'medium', status: 'resolved', assignedFacultyId: 'faculty-1', response: 'Good catch - the example has been corrected to match the stated fixed-support condition.', createdAt: dateOffset(44), resolvedAt: dateOffset(41) },
  { id: 'fb-8', studentId: 'student-9', studentName: 'Imran Kumar', category: 'technical-issue', subject: 'Platform', message: 'The question palette colors did not update immediately after marking a question for review.', priority: 'medium', status: 'in-progress', assignedFacultyId: 'faculty-1', createdAt: dateOffset(12) },
  { id: 'fb-9', studentId: 'student-14', studentName: 'Harini Krishnan', category: 'incorrect-answer', subject: 'Surveying', message: 'Question on Levelling appears to have two correct options marked.', priority: 'high', status: 'open', createdAt: dateOffset(9) },
  { id: 'fb-10', studentId: 'student-19', studentName: 'Manoj Subramaniam', category: 'general', subject: 'Platform', message: 'It would help to see our rank change over time on the leaderboard, not just the current position.', priority: 'low', status: 'rejected', response: 'Noted as a future enhancement, but not planned for the current release.', createdAt: dateOffset(35), resolvedAt: dateOffset(32) },
  { id: 'fb-11', studentId: 'student-24', studentName: 'Sangeetha Murthy', category: 'missing-content', subject: 'Transportation Engineering', message: 'Pavement Design chapter is missing a summary of IRC design charts.', priority: 'medium', status: 'open', createdAt: dateOffset(17) },
  { id: 'fb-12', studentId: 'student-6', studentName: 'Lakshmi Krishnan', category: 'incorrect-solution', subject: 'Engineering Mathematics', message: 'Step 3 of the Laplace transform example skips a key simplification.', priority: 'low', status: 'resolved', response: 'Added the missing simplification step to the example.', createdAt: dateOffset(50), resolvedAt: dateOffset(47) },
]

export function getNotificationsForUser(userId: string) {
  return notifications.filter((n) => n.userId === userId)
}
export function getBookmarksForStudent(studentId: string) {
  return bookmarks.filter((b) => b.studentId === studentId)
}
export function getMessagesForBatch(batchId: string) {
  return chatMessages.filter((m) => m.batchId === batchId)
}
