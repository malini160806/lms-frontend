export const notificationsSeed = [
  { id: 'n-1', category: 'challenge', title: "Today's Daily Challenge is live", description: 'Principal Stresses & Mohr\'s Circle - 5 questions, +25 XP.', date: '2026-12-24', time: '07:00 AM', read: false, href: '/app/daily-challenge' },
  { id: 'n-2', category: 'chat', title: 'New message in January Batch', description: 'Dr. Lakshmi Pillai: Reminder - Mock Test #5 tomorrow at 10 AM.', date: '2026-12-24', time: '08:00 AM', read: false, href: '/app/chat' },
  { id: 'n-3', category: 'test', title: 'Test published: GATE Civil Full Mock Test #5', description: 'Scheduled for tomorrow 10:00 AM - 45 minutes, 27 marks.', date: '2026-12-23', time: '05:30 PM', read: true, href: '/app/tests' },
  { id: 'n-4', category: 'assignment', title: 'Assignment reviewed', description: '"SFD & BMD Practice Sheet" has been reviewed with feedback.', date: '2026-12-23', time: '11:10 AM', read: true, href: '/app/lectures' },
  { id: 'n-5', category: 'course', title: 'New lecture added', description: "Flow Through Pipes - Darcy-Weisbach has been added to Fluid Mechanics.", date: '2026-12-20', time: '09:00 AM', read: true, href: '/app/lectures' },
  { id: 'n-6', category: 'chat', title: 'You were mentioned', description: 'Diya Raj replied to your question about Darcy-Weisbach.', date: '2026-12-18', time: '07:16 PM', read: true, href: '/app/chat' },
]

export const CATEGORY_META = {
  challenge: { tile: 'test', label: 'Daily Challenge' },
  test: { tile: 'test', label: 'Test' },
  assignment: { tile: 'assignment', label: 'Assignment' },
  chat: { tile: 'chat', label: 'Chat' },
  course: { tile: 'course', label: 'Course update' },
}
