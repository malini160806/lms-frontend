import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ChevronDown, ChevronRight, Lock, CheckCircle2, Circle, Award } from 'lucide-react'
import { subjects } from '@/data/mock/subjects'
import { usePracticeStore, UNLOCK_THRESHOLD } from '@/store/practiceStore'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/Button'

function flattenSubtopics(topic) {
  return topic.subtopics ?? []
}

export default function SyllabusPage() {
  const navigate = useNavigate()
  const [expandedSubject, setExpandedSubject] = useState(subjects[0].id)
  const [expandedUnit, setExpandedUnit] = useState(subjects[0].units[0].id)
  const [selectedTopic, setSelectedTopic] = useState({
    subjectId: subjects[0].id,
    unitId: subjects[0].units[0].id,
    topic: subjects[0].units[0].topics[0],
  })

  const { getTopicProgress, isTopicUnlocked, isTopicMastered } = usePracticeStore()

  function handleTopicClick(subjectId, unitId, topic) {
    if (!isTopicUnlocked(topic.id)) {
      toast.info(`Score ${UNLOCK_THRESHOLD}% in the previous subtopic to unlock.`)
      return
    }
    setSelectedTopic({ subjectId, unitId, topic })
  }

  const tree = (
    <div className="syllabus-tree">
      {subjects.map((subject) => (
        <div key={subject.id} className="syllabus-tree__subject">
          <button
            className="syllabus-tree__subject-header"
            onClick={() => setExpandedSubject(expandedSubject === subject.id ? null : subject.id)}
          >
            <div className={`icon-tile icon-tile--${subject.color}`} style={{ width: 32, height: 32 }}>
              <Award size={16} strokeWidth={1.75} />
            </div>
            <span className="text-body" style={{ fontWeight: 700, flex: 1 }}>{subject.name}</span>
            {expandedSubject === subject.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </button>

          {expandedSubject === subject.id && (
            <div className="syllabus-tree__units">
              {subject.units.map((unit) => (
                <div key={unit.id}>
                  <button
                    className="syllabus-tree__unit-header"
                    onClick={() => setExpandedUnit(expandedUnit === unit.id ? null : unit.id)}
                  >
                    <span className="text-secondary" style={{ fontWeight: 700, flex: 1 }}>{unit.name}</span>
                    {expandedUnit === unit.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>

                  {expandedUnit === unit.id && (
                    <div className="syllabus-tree__topics">
                      {unit.topics.map((topic) => {
                        const progress = getTopicProgress(topic.id)
                        const unlocked = isTopicUnlocked(topic.id)
                        const mastered = isTopicMastered(topic.id)
                        const isSelected = selectedTopic.topic?.id === topic.id
                        return (
                          <button
                            key={topic.id}
                            className={cn('syllabus-topic-row', isSelected && 'is-selected', !unlocked && 'is-locked')}
                            onClick={() => handleTopicClick(subject.id, unit.id, topic)}
                          >
                            {!unlocked ? (
                              <Lock size={16} className="text-secondary" />
                            ) : mastered ? (
                              <CheckCircle2 size={16} className="text-success" />
                            ) : (
                              <Circle size={16} className="text-secondary" />
                            )}
                            <span style={{ flex: 1 }}>{topic.name}</span>
                            {unlocked && (
                              <span className="text-caption">{progress.bestPercent || 0}%</span>
                            )}
                            {mastered && <span className="chip chip--success">Mastered</span>}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )

  return (
    <>
      <div className="mobile-only stack stack-md">
        <h1 className="heading-lg">Syllabus</h1>
        {tree}
      </div>

      <div className="laptop-only syllabus-laptop-grid">
        <div className="card syllabus-laptop-grid__tree">{tree}</div>
        <div className="card syllabus-laptop-grid__detail">
          <TopicDetail
            topic={selectedTopic.topic}
            progress={getTopicProgress(selectedTopic.topic?.id)}
            mastered={isTopicMastered(selectedTopic.topic?.id)}
            onStart={() => navigate(`/app/notes/${selectedTopic.subjectId}/${selectedTopic.topic.id}`)}
            onPractice={() => navigate(`/app/practice/${selectedTopic.topic.id}`)}
          />
        </div>
      </div>
    </>
  )
}

function TopicDetail({ topic, progress, mastered, onStart, onPractice }) {
  if (!topic) return null
  const subtopics = flattenSubtopics(topic)

  return (
    <div className="stack stack-lg">
      <div>
        <span className="text-caption">Topic</span>
        <h2 className="heading-md">{topic.name}</h2>
      </div>

      <div className="row-between">
        <span className="text-secondary">Progress</span>
        <span className="text-body" style={{ fontWeight: 700 }}>{progress.bestPercent || 0}%</span>
      </div>
      <div className="onboarding-progress-track">
        <div className="onboarding-progress-fill" style={{ '--progress': `${progress.bestPercent || 0}%` }} />
      </div>
      {mastered && <span className="chip chip--success" style={{ alignSelf: 'flex-start' }}>Mastered</span>}

      <div>
        <span className="text-caption">Subtopics</span>
        <ul className="stack stack-sm" style={{ marginTop: 'var(--space-2)' }}>
          {subtopics.map((s) => (
            <li key={s.id} className="text-secondary">· {s.name}</li>
          ))}
        </ul>
      </div>

      <div className="row row-gap-md">
        <Button variant="secondary" onClick={onStart}>
          {progress.attempts > 0 ? 'Continue reading' : 'Start learning'}
        </Button>
        <Button onClick={onPractice}>Practice</Button>
      </div>
    </div>
  )
}
