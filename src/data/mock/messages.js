export const batchMembers = [
  { id: 'student-aarav', name: 'Aarav Mehta', online: true },
  { id: 'student-2', name: 'Arjun Kumar', online: true },
  { id: 'student-3', name: 'Diya Raj', online: false },
  { id: 'student-4', name: 'Karthik Subramaniam', online: true },
  { id: 'student-5', name: 'Priya Narayanan', online: false },
  { id: 'faculty-1', name: 'Dr. Lakshmi Pillai (Faculty)', online: true },
]

export const pinnedAnnouncement = {
  id: 'pin-1',
  author: 'Dr. Lakshmi Pillai',
  text: 'Mock Test #5 is scheduled for tomorrow 10:00 AM. Please review the Fluid Mechanics unit before attempting it.',
  date: '2026-12-23',
}

export const seedMessages = [
  { id: 'm-1', senderId: 'faculty-1', senderName: 'Dr. Lakshmi Pillai', text: 'Good morning everyone! Today we will cover Mohr\'s circle construction in detail.', date: '2026-12-22', time: '09:02 AM' },
  { id: 'm-2', senderId: 'student-2', senderName: 'Arjun Kumar', text: 'Ma\'am, can you share the worked example PDF from yesterday\'s session?', date: '2026-12-22', time: '09:05 AM' },
  { id: 'm-3', senderId: 'faculty-1', senderName: 'Dr. Lakshmi Pillai', text: 'Sure, uploading it to the Lectures section now.', date: '2026-12-22', time: '09:06 AM', attachment: { type: 'pdf', name: 'mohrs_circle_worked_examples.pdf' } },
  { id: 'm-4', senderId: 'student-4', senderName: 'Karthik Subramaniam', text: 'Thank you! This really helped with Q6 in the practice set.', date: '2026-12-23', time: '06:40 PM' },
  { id: 'm-5', senderId: 'student-aarav', senderName: 'Aarav Mehta', text: 'Does anyone have notes on the Darcy-Weisbach derivation? Struggling with the friction factor part.', date: '2026-12-23', time: '07:12 PM' },
  { id: 'm-6', senderId: 'student-3', senderName: 'Diya Raj', text: 'Check the Fluid Mechanics unit notes, subtopic 1.2 covers it well with a diagram.', date: '2026-12-23', time: '07:15 PM' },
  { id: 'm-7', senderId: 'faculty-1', senderName: 'Dr. Lakshmi Pillai', text: 'Reminder: Mock Test #5 tomorrow at 10 AM. All the best!', date: '2026-12-24', time: '08:00 AM' },
]
