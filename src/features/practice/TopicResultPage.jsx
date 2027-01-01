import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Trophy, RotateCcw, ArrowRight, ListChecks } from 'lucide-react'
import { ProgressRing } from '@/components/cards/ProgressRing'
import { Button } from '@/components/ui/Button'
import { usePracticeStore, UNLOCK_THRESHOLD } from '@/store/practiceStore'
import { getAllTopics } from '@/data/mock/subjects'

export default function TopicResultPage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state

  const { isTopicMastered } = usePracticeStore()
  const topic = getAllTopics().find((t) => t.id === topicId)

  if (!state) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">No recent attempt found</h2>
        <p className="text-secondary">Attempt this topic's practice questions to see your result here.</p>
        <Button onClick={() => navigate(`/app/practice/${topicId}`)}>Start practice</Button>
      </div>
    )
  }

  const { total, correctCount, percent, topicName, timeTakenMinutes } = state
  const unanswered = 0
  const incorrect = total - correctCount - unanswered
  const mastered = isTopicMastered(topicId)
  // Matches practiceStore.isTopicUnlocked's own threshold - this is what
  // actually gates the next subtopic, distinct from (lower than) mastery.
  const unlocked = percent >= UNLOCK_THRESHOLD

  return (
    <div className="topic-result stack stack-lg">
      <div className="card stack stack-lg text-center challenge-result-card">
        {unlocked && <div className="animate-pop"><Trophy size={32} className="text-warning" /></div>}
        <ProgressRing percent={percent} size={140} label="Score" />
        <div>
          <h1 className="heading-lg">{topicName}</h1>
          <p className="text-secondary">
            {mastered ? "You've mastered this topic!" : unlocked ? 'Great work - almost there!' : 'Keep practicing to improve your score.'}
          </p>
        </div>

        <div className="result-stat-grid">
          <div className="result-stat result-stat--success">
            <span className="heading-sm">{correctCount}</span>
            <span className="text-caption">Correct</span>
          </div>
          <div className="result-stat result-stat--danger">
            <span className="heading-sm">{incorrect}</span>
            <span className="text-caption">Incorrect</span>
          </div>
          <div className="result-stat result-stat--neutral">
            <span className="heading-sm">{unanswered}</span>
            <span className="text-caption">Unanswered</span>
          </div>
          <div className="result-stat result-stat--neutral">
            <span className="heading-sm">{Math.round(timeTakenMinutes)}m</span>
            <span className="text-caption">Time taken</span>
          </div>
        </div>

        {unlocked ? (
          <div className="chip chip--success">
            <ListChecks size={14} strokeWidth={1.75} /> Next topic unlocked
          </div>
        ) : (
          <div className="chip chip--warning">Score {UNLOCK_THRESHOLD}% to unlock the next subtopic</div>
        )}

        <div className="row row-gap-md row-wrap row-center">
          <Button variant="secondary" onClick={() => navigate(`/app/practice/${topicId}`)}>
            <RotateCcw size={16} /> Retry
          </Button>
          {topic && (
            <Button variant="secondary" onClick={() => navigate(`/app/notes/${topic.subjectId}/${topicId}`)}>
              Review notes
            </Button>
          )}
          <Button onClick={() => navigate('/app/syllabus')}>
            Continue <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  )
}
