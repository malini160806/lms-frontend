import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, Trophy, CheckCircle2, XCircle, ArrowRight, ArrowLeft } from 'lucide-react'
import { dailyChallenge } from '@/data/mock/dashboard'
import { dailyChallengeQuestions, challengeHistory } from '@/data/mock/challenges'
import { isAnswerCorrect } from '@/data/mock/questions'
import { useChallengeStore } from '@/store/challengeStore'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { formatCountdownShort } from '@/utils/time'

const PLAYER_DURATION_SECONDS = 10 * 60

function timeLeftLabel() {
  return formatCountdownShort(dailyChallenge.expiresAt())
}

function formatPlayerTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const TABS = [
  { key: 'intro', label: 'Intro' },
  { key: 'player', label: 'Player' },
  { key: 'result', label: 'Result' },
]

export default function DailyChallengePage() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('intro')
  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState(null)
  const [checked, setChecked] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [playerEndAt, setPlayerEndAt] = useState(null)
  const [remainingSeconds, setRemainingSeconds] = useState(PLAYER_DURATION_SECONDS)
  const correctCountRef = useRef(correctCount)
  correctCountRef.current = correctCount

  const user = useAuthStore((s) => s.user)
  const { getAttemptsLeftToday, recordAttempt } = useChallengeStore()
  const attemptsLeft = getAttemptsLeftToday()
  const question = dailyChallengeQuestions[index]
  const reachedPlayer = phase === 'player' || phase === 'result'
  const reachedResult = phase === 'result'

  // The player view showed a hardcoded "08:42" that never moved - this
  // actually counts down from the same 10 minutes the intro screen
  // advertises, and auto-submits whatever's answered so far at zero.
  useEffect(() => {
    if (phase !== 'player' || !playerEndAt) return undefined
    function tick() {
      const secs = Math.max(0, Math.round((playerEndAt - Date.now()) / 1000))
      setRemainingSeconds(secs)
      if (secs === 0) {
        const percent = Math.round((correctCountRef.current / dailyChallengeQuestions.length) * 100)
        recordAttempt(percent)
        setPhase('result')
      }
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, playerEndAt])

  function selectOption(key) {
    if (checked) return
    if (question.type === 'msq') {
      setResponse((prev) => {
        const arr = Array.isArray(prev) ? prev : []
        return arr.includes(key) ? arr.filter((k) => k !== key) : [...arr, key]
      })
    } else {
      setResponse(key)
    }
  }

  function checkAnswer() {
    const isCorrect = isAnswerCorrect(question, response)
    if (isCorrect) setCorrectCount((c) => c + 1)
    setChecked(true)
  }

  function startChallenge() {
    setPhase('player')
    setIndex(0)
    setResponse(null)
    setChecked(false)
    setCorrectCount(0)
    setRemainingSeconds(PLAYER_DURATION_SECONDS)
    setPlayerEndAt(Date.now() + PLAYER_DURATION_SECONDS * 1000)
  }

  function nextQuestion() {
    if (index + 1 < dailyChallengeQuestions.length) {
      setIndex(index + 1)
      setResponse(null)
      setChecked(false)
    } else {
      const percent = Math.round((correctCount / dailyChallengeQuestions.length) * 100)
      recordAttempt(percent)
      setPhase('result')
    }
  }

  function goToTab(key) {
    if (key === 'intro') setPhase('intro')
    else if (key === 'player' && reachedPlayer) setPhase('player')
    else if (key === 'result' && reachedResult) setPhase('result')
  }

  const percent = Math.round((correctCount / dailyChallengeQuestions.length) * 100)
  const answerCorrect = checked && isAnswerCorrect(question, response)

  function IntroBody() {
    return (
      <div className="challenge-intro stack stack-lg">
        <div className="challenge-intro-card row-between row-wrap">
          <div>
            <span className="text-caption text-caption--primary">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
            <h2 className="heading-sm">{dailyChallengeQuestions.length} Questions · 10 mins</h2>
            <p className="text-secondary">{dailyChallenge.title} · +{dailyChallenge.xpBonus} XP bonus</p>
            <span className="row row-gap-sm text-secondary"><Flame size={14} /> {user?.studyStreak ?? 0} day streak</span>
          </div>
          <span className="chip">{attemptsLeft} left</span>
        </div>
        <Button fullWidth disabled={attemptsLeft <= 0} onClick={startChallenge} className="laptop-only">
          {attemptsLeft > 0 ? 'Start Daily Challenge' : 'No attempts left today'}
        </Button>

        <div className="card stack stack-md">
          <h2 className="heading-sm">Previous challenges</h2>
          <div className="stack stack-sm">
            {challengeHistory.map((h) => (
              <div key={h.date} className="row-between">
                <div>
                  <span className="text-body">{h.title}</span>
                  <div className="text-secondary">{new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                </div>
                {h.completed ? (
                  <span className="chip chip--success">{h.score}%</span>
                ) : (
                  <span className="chip">Missed</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  function PlayerBody() {
    return (
      <div className="practice-layout">
        <div className="practice-main stack stack-lg">
          <div className="row-between">
            <span className="chip chip--primary">Question {index + 1} of {dailyChallengeQuestions.length}</span>
            <span className="text-mono text-warning text-strong">{formatPlayerTime(remainingSeconds)}</span>
          </div>
          <div className="onboarding-progress-track">
            <div className="onboarding-progress-fill" style={{ '--progress': `${((index + 1) / dailyChallengeQuestions.length) * 100}%` }} />
          </div>

          <div className="card stack stack-lg">
            <p className="text-body question-text">{question.text}</p>
            <div className="stack stack-sm">
              {question.type === 'numerical' ? (
                <input
                  className="input text-mono numerical-answer-input"
                  placeholder="Enter numeric answer"
                  value={response ?? ''}
                  disabled={checked}
                  onChange={(e) => setResponse(e.target.value)}
                />
              ) : (
                question.options.map((option) => {
                  const isSelected = Array.isArray(response) ? response.includes(option.key) : response === option.key
                  const isCorrectOption = question.correct.includes(option.key)
                  let state = ''
                  if (checked) {
                    if (isCorrectOption) state = 'is-correct'
                    else if (isSelected) state = 'is-incorrect'
                  } else if (isSelected) state = 'is-selected'
                  return (
                    <button key={option.key} className={cn('option-card', state)} onClick={() => selectOption(option.key)} disabled={checked}>
                      <span className="option-card__badge">{option.key}</span>
                      <span className="option-card__label">{option.text}</span>
                      {checked && isCorrectOption && <CheckCircle2 size={18} className="text-success" />}
                      {checked && isSelected && !isCorrectOption && <XCircle size={18} className="text-danger" />}
                    </button>
                  )
                })
              )}
            </div>

            {checked && (
              <div className={cn('card', answerCorrect ? 'explanation-card--correct' : 'explanation-card--incorrect')}>
                <span className="text-body text-strong">{answerCorrect ? 'Correct!' : 'Not quite'}</span>
                <p className="text-secondary">{question.explanation}</p>
              </div>
            )}

            <div className="row-end">
              {!checked ? (
                <Button onClick={checkAnswer} disabled={response == null || response === '' || (Array.isArray(response) && response.length === 0)}>
                  Check answer
                </Button>
              ) : (
                <Button onClick={nextQuestion}>
                  {index + 1 < dailyChallengeQuestions.length ? 'Next question' : 'Finish'} <ArrowRight size={16} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  function ResultBody() {
    return (
      <div className="topic-result stack stack-lg">
        <div className="card stack stack-lg text-center challenge-result-card">
          <Trophy size={32} className="text-warning" />
          <h1 className="heading-lg">{percent}% today</h1>
          <p className="text-secondary">{correctCount} of {dailyChallengeQuestions.length} correct · +{dailyChallenge.xpBonus} XP earned</p>
          <div className="chip chip--success"><Flame size={14} /> Streak extended to {(user?.studyStreak ?? 0) + 1} days</div>
          <Button onClick={() => setPhase('intro')}>Done</Button>
        </div>
      </div>
    )
  }

  function renderBody() {
    if (phase === 'player') return <PlayerBody />
    if (phase === 'result') return <ResultBody />
    return <IntroBody />
  }

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="challenge-mobile mobile-only">
        <header className="challenge-mobile__hero">
          <div className="row-between">
            <button type="button" className="btn btn-icon btn-secondary" aria-label="Back" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} strokeWidth={1.75} />
            </button>
            <span className="challenge-mobile__timer text-mono">{timeLeftLabel()}</span>
          </div>
          <h1 className="heading-md">Daily Challenge</h1>
          <p className="text-secondary">{dailyChallenge.title} · {attemptsLeft} attempts left</p>
          <nav aria-label="Daily challenge view" className="challenge-mobile__tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={cn('challenge-mobile__tab', phase === t.key && 'is-active')}
                onClick={() => goToTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="challenge-mobile__sheet">{renderBody()}</main>

        {phase === 'intro' && (
          <footer className="challenge-mobile__footer">
            <button type="button" className="btn btn-primary btn-full" disabled={attemptsLeft <= 0} onClick={startChallenge}>
              {attemptsLeft > 0 ? "Start today's challenge" : 'No attempts left today'}
            </button>
          </footer>
        )}
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="challenge-laptop laptop-only">
        <header className="challenge-laptop__header">
          <div className="row row-gap-md">
            <h1 className="heading-sm">Daily Challenge</h1>
            <span className="chip chip--warning"><Flame size={14} /> {user?.studyStreak ?? 0}-Day Streak</span>
          </div>
          <nav aria-label="Daily challenge view" className="segmented-control challenge-laptop__tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={cn('segmented-control__option', phase === t.key && 'is-active')}
                onClick={() => goToTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </header>
        <div className="challenge-laptop__main">{renderBody()}</div>
      </div>
    </>
  )
}
