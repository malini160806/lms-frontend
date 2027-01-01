import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'
import { Flame, Award, LogOut, Moon, Sun, Monitor, KeyRound, Star, Pencil } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'
import { useFeedbackStore } from '@/store/feedbackStore'
import { usePracticeStore } from '@/store/practiceStore'
import { getCourseById, getBatchById } from '@/data/mock/courses'
import { subjects } from '@/data/mock/subjects'
import { tests } from '@/data/mock/tests'
import { feedbackSchema } from '@/schemas/feedbackSchema'
import { Avatar } from '@/components/common/Avatar'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { cn } from '@/utils/cn'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]
const FEEDBACK_CATEGORIES = ['Bug report', 'Feature request', 'Content issue', 'General feedback']

export default function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { theme, setTheme } = useUiStore()
  const getSubjectPercent = usePracticeStore((s) => s.getSubjectPercent)
  const subjectProgress = subjects.map((s) => ({ subjectId: s.id, name: s.name, percent: getSubjectPercent(s.id) }))
  const course = getCourseById(user?.courseId)
  const batch = getBatchById(user?.batchId)
  const submitFeedback = useFeedbackStore((s) => s.submitFeedback)
  const [rating, setRating] = useState(0)

  const completedTests = tests.filter((t) => t.status === 'completed' && t.result)
  const avgScore = completedTests.length
    ? Math.round(completedTests.reduce((sum, t) => sum + t.result.percentage, 0) / completedTests.length)
    : 0

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(feedbackSchema) })

  function onSubmitFeedback(values) {
    submitFeedback({ ...values, student: user?.name ?? 'Unknown student' })
    toast.success('Thanks for your feedback!')
    reset()
    setRating(0)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="stack stack-lg profile-page">
      <div className="card row row-gap-md row-wrap">
        <Avatar name={user?.name} size="lg" />
        <div className="flex-1-minw0">
          <h1 className="heading-lg">{user?.name}</h1>
          <p className="text-secondary">{course?.name} · {batch?.name}</p>
        </div>
        <span className="chip chip--streak">
          <Flame size={14} strokeWidth={1.75} className="text-warning" /> {user?.studyStreak ?? 0}d streak
        </span>
      </div>

      <div className="profile-top-grid">
      <div className="card stack stack-md">
        <h2 className="heading-sm">Topic mastery map</h2>
        <div className="mastery-grid">
          {subjectProgress.slice(0, 4).map((s) => (
            <div key={s.subjectId} className={cn('mastery-tile', s.percent >= 80 && 'mastery-tile--mastered')}>
              <span className="text-secondary">{s.name}</span>
              <span className="text-body text-strong">
                {s.percent >= 80 ? 'Mastered' : `${s.percent}%`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card stack stack-md">
        <h2 className="heading-sm">Send feedback</h2>
        <form className="stack stack-md" onSubmit={handleSubmit(onSubmitFeedback)} noValidate>
          <FormField label="Category" error={errors.category?.message}>
            <select className="select" {...register('category')}>
              <option value="">Select category</option>
              {FEEDBACK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>

          <FormField label="Rating" error={errors.rating?.message}>
            <div className="row row-gap-sm">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="btn btn-icon btn-ghost"
                  onClick={() => { setRating(n); setValue('rating', n, { shouldValidate: true }) }}
                >
                  <Star size={20} fill={n <= rating ? 'currentColor' : 'none'} className={n <= rating ? 'text-warning' : 'text-secondary'} />
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Platform" error={errors.platform?.message}>
            <div className="row row-gap-sm">
              <label className="checkbox-row"><input type="radio" value="web" {...register('platform')} /> Web</label>
              <label className="checkbox-row"><input type="radio" value="mobile" {...register('platform')} /> Mobile</label>
            </div>
          </FormField>

          <FormField label="Message" error={errors.message?.message}>
            <textarea className="textarea" placeholder="Tell us what's working well or what could be better…" {...register('message')} />
          </FormField>

          <Button type="submit">Submit feedback</Button>
        </form>
      </div>
      </div>

      <div className="profile-stat-grid">
        <div className="card stack stack-sm">
          <span className="text-caption">Current streak</span>
          <span className="heading-md row row-gap-sm"><Flame className="text-warning" size={24} /> {user?.studyStreak ?? 0} days</span>
        </div>
        <div className="card stack stack-sm">
          <span className="text-caption">Best streak</span>
          <span className="heading-md row row-gap-sm"><Award className="text-primary" size={24} /> {user?.bestStreak ?? 0} days</span>
        </div>
        <div className="card stack stack-sm">
          <span className="text-caption">Tests taken</span>
          <span className="heading-md">{completedTests.length}</span>
        </div>
        <div className="card stack stack-sm">
          <span className="text-caption">Average score</span>
          <span className="heading-md">{avgScore}%</span>
        </div>
      </div>

      <div className="card stack stack-md">
        <h2 className="heading-sm">Subject progress &amp; topic mastery</h2>
        {subjectProgress.map((s) => (
          <div key={s.subjectId} className="stack stack-sm">
            <div className="row-between">
              <span className="text-body">{s.name}</span>
              <span className="text-secondary">{s.percent}%</span>
            </div>
            <div className="onboarding-progress-track">
              <div className="onboarding-progress-fill" style={{ '--progress': `${s.percent}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="card stack stack-md">
        <h2 className="heading-sm">Settings</h2>
        <div className="row-between row-wrap">
          <span className="text-body">Theme</span>
          <div className="segmented-control segmented-control--narrow">
            {THEMES.map((t) => (
              <button
                key={t.value}
                className={cn('segmented-control__option', theme === t.value && 'is-active')}
                onClick={() => setTheme(t.value)}
              >
                <t.icon size={14} /> {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="row-between row-wrap">
          <span className="text-body">Password</span>
          <Button variant="secondary" size="sm" onClick={() => toast.info('Change-password flow is a demo-only control.')}>
            <KeyRound size={14} /> Change password
          </Button>
        </div>
        <div className="row-between row-wrap">
          <span className="text-body">Profile</span>
          <Button variant="secondary" size="sm" onClick={() => toast.info('Profile editing is a demo-only control.')}>
            <Pencil size={14} /> Edit profile
          </Button>
        </div>
        <div className="row-between row-wrap">
          <span className="text-body">Session</span>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </Button>
        </div>
      </div>
    </div>
  )
}
