import type { Notification, NotificationPreferences } from '@/types'

export const NOTIFICATION_TYPE_PREF_KEY: Record<Notification['type'], keyof NotificationPreferences> = {
  'course-announcement': 'courseAnnouncements',
  'study-material': 'newStudyMaterial',
  'upcoming-test': 'upcomingTests',
  'test-result': 'testResults',
  'daily-challenge': 'dailyChallengeReminders',
  'faculty-announcement': 'facultyAnnouncements',
  'feedback-response': 'feedbackResponses',
}

export function filterNotificationsByPreferences(
  notifications: Notification[],
  prefs: NotificationPreferences,
) {
  return notifications.filter((n) => prefs[NOTIFICATION_TYPE_PREF_KEY[n.type]])
}
