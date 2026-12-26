import { Link } from 'react-router-dom'
import { Bell, Flame, Zap, BookOpen, FileClock, ChevronRight, ListChecks, Dumbbell, ClipboardList, Video, Bookmark, MessageCircle } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'
import { ProgressRing } from '@/components/cards/ProgressRing'
import {
  dailyChallenge,
  continueStudying,
  upcomingTest,
  weeklyStudyHours,
  batchRank,
  mainTopicMastery,
} from '@/data/mock/dashboard'
import { getBatchById, getCourseById } from '@/data/mock/courses'
import { formatCountdownShort, formatCountdownClock } from '@/utils/time'

const QUICK_ACCESS = [
  { to: '/app/syllabus', label: 'Syllabus', icon: ListChecks, tile: 'folder' },
  { to: '/app/syllabus', label: 'Practice', icon: Dumbbell, tile: 'assignment' },
  { to: '/app/tests', label: 'Tests', icon: ClipboardList, tile: 'test' },
  { to: '/app/lectures', label: 'Lectures', icon: Video, tile: 'video' },
  { to: '/app/bookmarks', label: 'Bookmarks', icon: Bookmark, tile: 'notes' },
  { to: '/app/chat', label: 'Batch Chat', icon: MessageCircle, tile: 'chat' },
]

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function HomePage() {
  const user = useAuthStore((s) => s.user)
  const unreadNotifications = useNotificationStore((s) => s.getUnreadCount())
  const batch = getBatchById(user?.batchId)
  const course = getCourseById(user?.courseId)
  const firstName = user?.name?.split(' ')[0] ?? 'there'
  const maxHours = Math.max(...weeklyStudyHours.map((d) => d.hours))
  const totalHours = weeklyStudyHours.reduce((sum, d) => sum + d.hours, 0)
  const todayIndex = (new Date().getDay() + 6) % 7

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="mobile-shell mobile-only">
        <div className="mobile-shell__header">
          <div className="row-between">
            <div>
              <div className="chip chip--primary">
                {course?.exam} {course?.name?.match(/\d{4}/)?.[0]} · {batch?.name}
              </div>
              <h1 className="heading-lg home-greeting">
                {greeting()}, {firstName}
              </h1>
            </div>
            <div className="row row-gap-sm">
              <span className="chip chip--streak">
                <Flame size={14} strokeWidth={1.75} className="text-warning" /> {user?.studyStreak ?? 0}d
              </span>
              <Link to="/app/notifications" className="btn btn-icon btn-secondary home-bell" aria-label="Notifications">
                <Bell size={18} strokeWidth={1.75} />
                {unreadNotifications > 0 && <span className="icon-badge-dot" aria-hidden="true" />}
              </Link>
            </div>
          </div>
        </div>

        <div className="mobile-shell__sheet stack stack-md">
          <Link to="/app/syllabus" className="card-flat card-interactive row row-gap-md">
            <ProgressRing percent={mainTopicMastery.percent} size={64} />
            <div className="stack stack-sm" style={{ flex: 1 }}>
              <span className="text-body" style={{ fontWeight: 700 }}>{mainTopicMastery.subjectName}</span>
              <span className="text-secondary">
                {mainTopicMastery.topicsMastered} of {mainTopicMastery.totalTopics} topics mastered
              </span>
            </div>
            <ChevronRight size={20} className="text-secondary" />
          </Link>

          <DailyChallengeCard />
          <ContinueStudyingCard />
          <UpcomingTestCard />

          <div>
            <h2 className="heading-sm" style={{ marginBottom: 'var(--space-3)' }}>Quick access</h2>
            <QuickAccessGrid />
          </div>
        </div>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="laptop-only home-laptop-grid">
        <div className="stack stack-lg home-laptop-main">
          <div className="card-flat home-greeting-banner row-between">
            <div className="stack stack-md" style={{ maxWidth: 440 }}>
              <span className="text-caption">
                {greeting().toUpperCase()}, {firstName.toUpperCase()}
              </span>
              <h1 className="heading-lg">Ready for today's civil study?</h1>
              <p className="text-secondary">
                You are 14% ahead of your {batch?.name} target this week.
              </p>
              <div className="row row-gap-md">
                <Link to={`/app/notes/${continueStudying.subjectId}/${continueStudying.topicId}`} className="btn btn-primary">
                  Resume SFD &amp; BMD
                </Link>
                <Link to="/app/syllabus" className="btn btn-secondary">
                  View Syllabus
                </Link>
              </div>
            </div>
            <ProgressRing percent={66} size={104} label="Course" />
          </div>

          <DailyChallengeCard laptop />
          <ContinueStudyingCard laptop />

          <div className="card">
            <div className="row-between" style={{ marginBottom: 'var(--space-5)' }}>
              <h2 className="heading-sm">Weekly study progress</h2>
              <span className="text-secondary">+2.4 hrs vs last week</span>
            </div>
            <div className="weekly-chart">
              {weeklyStudyHours.map((d, i) => (
                <div key={d.day} className="weekly-chart__col">
                  <div
                    className="weekly-chart__bar"
                    data-active={i === todayIndex}
                    style={{ '--bar-height': `${(d.hours / maxHours) * 100}%` }}
                  />
                  <span className="text-caption">{d.day}</span>
                </div>
              ))}
            </div>
            <div className="row-between" style={{ marginTop: 'var(--space-4)' }}>
              <span className="text-body" style={{ fontWeight: 700 }}>{totalHours.toFixed(1)} hours studied</span>
            </div>
          </div>
        </div>

        <aside className="stack stack-lg home-laptop-side">
          <div className="card stack stack-md">
            <h3 className="heading-sm">Current Streak</h3>
            <div className="row row-gap-sm">
              <Flame size={28} strokeWidth={1.75} className="text-warning" />
              <span className="heading-lg">{user?.studyStreak ?? 0} Days</span>
            </div>
            <span className="text-secondary">Best: {user?.bestStreak ?? 0}</span>
          </div>

          <div className="card stack stack-md">
            <span className="text-caption">Upcoming Test</span>
            <h3 className="heading-sm">{upcomingTest.title}</h3>
            <span className="text-secondary">{upcomingTest.scheduledLabel}</span>
            <Link to={`/app/tests/${upcomingTest.id}/instructions`} className="btn btn-secondary btn-full">
              View Instructions
            </Link>
          </div>

          <div className="card stack stack-md">
            <span className="text-caption">{batch?.name} Rank</span>
            <h3 className="heading-sm">Rank #{batchRank.rank} of {batchRank.totalStudents} students</h3>
            <span className="text-secondary">Accuracy rate {batchRank.accuracyPercent}%</span>
          </div>
        </aside>
      </div>
    </>
  )
}

function DailyChallengeCard({ laptop }) {
  return (
    <div className={laptop ? 'card-gradient daily-challenge-card daily-challenge-card--row' : 'card-gradient daily-challenge-card'}>
      <div className="row-between">
        <span className="chip daily-challenge-card__pill">
          <Zap size={14} strokeWidth={1.75} /> Daily Challenge
        </span>
        <span className="chip daily-challenge-card__pill text-mono">
          {laptop ? formatCountdownClock(dailyChallenge.expiresAt()) : formatCountdownShort(dailyChallenge.expiresAt())}
        </span>
      </div>
      <div className="stack stack-sm">
        <h3 className="heading-sm" style={{ color: '#fff' }}>{dailyChallenge.title}</h3>
        <span style={{ opacity: 0.85 }}>
          {dailyChallenge.questionCount} questions · {dailyChallenge.attemptsLeft} attempts left today
          {laptop && ` · +${dailyChallenge.xpBonus} XP bonus`}
        </span>
      </div>
      <Link to="/app/daily-challenge" className="btn btn-white">
        Start challenge
      </Link>
    </div>
  )
}

function ContinueStudyingCard({ laptop }) {
  return (
    <Link
      to={`/app/notes/${continueStudying.subjectId}/${continueStudying.topicId}`}
      className="card card-interactive row row-gap-md"
    >
      <div className="icon-tile icon-tile--soft">
        <BookOpen size={20} strokeWidth={1.75} />
      </div>
      <div className="stack stack-sm flex-1-minw0">
        <span className={laptop ? 'text-caption' : 'text-caption text-caption--plain text-caption--primary'}>
          Continue studying
        </span>
        <span className="text-body truncate" style={{ fontWeight: 700 }}>
          {laptop
            ? `${continueStudying.subjectName} · ${continueStudying.unitLabel}`
            : continueStudying.topicName}
        </span>
        <span className={laptop ? 'text-secondary' : 'text-secondary truncate'}>
          {laptop
            ? `${continueStudying.topicName} · ${continueStudying.subtopicLabel} · ${continueStudying.minutesLeft} min read left`
            : `Notes · ${continueStudying.notesProgressPercent}% completed`}
        </span>
      </div>
      <span className="btn btn-primary btn-sm">Resume</span>
    </Link>
  )
}

function UpcomingTestCard() {
  return (
    <Link to={`/app/tests/${upcomingTest.id}/instructions`} className="card card-interactive row row-gap-md">
      <div className="icon-tile icon-tile--test">
        <FileClock size={20} strokeWidth={1.75} />
      </div>
      <div className="stack stack-sm flex-1-minw0">
        <span className="text-caption text-caption--plain">
          Upcoming · {upcomingTest.scheduledLabel.replace(' · ', ' ')}
        </span>
        <span className="text-body truncate" style={{ fontWeight: 700 }}>{upcomingTest.title}</span>
        <span className="text-secondary truncate">
          {upcomingTest.questionCount} Qs · {upcomingTest.durationMinutes} mins · {upcomingTest.totalMarks} marks
        </span>
      </div>
      <ChevronRight size={20} className="text-secondary" />
    </Link>
  )
}

function QuickAccessGrid() {
  return (
    <div className="quick-access-grid">
      {QUICK_ACCESS.map(({ to, label, icon: Icon, tile }) => (
        <Link key={label} to={to} className="quick-access-item">
          <div className={`icon-tile icon-tile--${tile}`}>
            <Icon size={18} strokeWidth={1.75} />
          </div>
          <span className="text-secondary">{label}</span>
        </Link>
      ))}
    </div>
  )
}
