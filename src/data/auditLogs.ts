export interface AuditLogEntry {
  id: string
  actorName: string
  actorRole: 'admin' | 'superadmin' | 'faculty'
  action: string
  target: string
  createdAt: string
}

function dateOffset(hoursAgo: number) {
  const d = new Date('2026-12-22T09:00:00Z')
  d.setHours(d.getHours() - hoursAgo)
  return d.toISOString()
}

export const auditLogs: AuditLogEntry[] = [
  { id: 'log-1', actorName: 'Super Admin', actorRole: 'superadmin', action: 'Published course', target: 'GATE Civil Engineering 2026', createdAt: dateOffset(2) },
  { id: 'log-2', actorName: 'Dr. Ramesh Chandran', actorRole: 'faculty', action: 'Submitted question for review', target: 'Strength of Materials - Q42', createdAt: dateOffset(5) },
  { id: 'log-3', actorName: 'Academic Operations Admin', actorRole: 'admin', action: 'Approved question', target: 'Strength of Materials - Q42', createdAt: dateOffset(4) },
  { id: 'log-4', actorName: 'Academic Operations Admin', actorRole: 'admin', action: 'Created batch', target: 'GATE CE 2026 - Evening Batch', createdAt: dateOffset(20) },
  { id: 'log-5', actorName: 'Super Admin', actorRole: 'superadmin', action: 'Updated role', target: 'Divya Raj -> Student', createdAt: dateOffset(30) },
  { id: 'log-6', actorName: 'Prof. Meenakshi Iyer', actorRole: 'faculty', action: 'Published study material', target: 'Soil Classification - Fundamentals', createdAt: dateOffset(28) },
  { id: 'log-7', actorName: 'Academic Operations Admin', actorRole: 'admin', action: 'Published test', target: 'GATE CE Full Length Mock Test 2', createdAt: dateOffset(48) },
  { id: 'log-8', actorName: 'Super Admin', actorRole: 'superadmin', action: 'Deactivated user', target: 'Test Account - Spam', createdAt: dateOffset(72) },
  { id: 'log-9', actorName: 'Mr. Ashwin Prakash', actorRole: 'faculty', action: 'Resolved feedback', target: 'Feedback #fb-1', createdAt: dateOffset(96) },
  { id: 'log-10', actorName: 'Academic Operations Admin', actorRole: 'admin', action: 'Scheduled daily challenge', target: 'Daily Challenge - 22 Dec', createdAt: dateOffset(100) },
  { id: 'log-11', actorName: 'Super Admin', actorRole: 'superadmin', action: 'Updated platform settings', target: 'Examination Defaults', createdAt: dateOffset(120) },
  { id: 'log-12', actorName: 'Ms. Revathi Balan', actorRole: 'faculty', action: 'Created question', target: 'Surveying - Theodolite Surveying', createdAt: dateOffset(150) },
]
