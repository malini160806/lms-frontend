import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FileQuestion, Filter, History, Layers, Target } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { chapters, getQuestionsByChapter, getQuestionsBySubject, subjects } from '@/data'
import { usePracticeStore } from '@/stores/usePracticeStore'
import { ROUTES } from '@/constants/routes'
import type { DifficultyLevel } from '@/types'

type LocationState = { topicId?: string; chapterId?: string } | null

export function PracticeHubPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState
  const createSession = usePracticeStore((s) => s.createSession)
  const sessions = usePracticeStore((s) => s.sessions)

  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '')
  const [chapterId, setChapterId] = useState<string>(state?.chapterId ?? 'all')
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all')
  const [previousYearOnly, setPreviousYearOnly] = useState(false)

  const chapterOptions = useMemo(() => chapters.filter((c) => c.subjectId === subjectId), [subjectId])

  const matchingQuestions = useMemo(() => {
    let list = chapterId === 'all' ? getQuestionsBySubject(subjectId) : getQuestionsByChapter(chapterId)
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    if (previousYearOnly) list = list.filter((q) => q.previousYear)
    return list
  }, [subjectId, chapterId, difficulty, previousYearOnly])

  const pastSessions = Object.values(sessions).slice(-5).reverse()

  function startSession() {
    if (matchingQuestions.length === 0) return
    const subjectName = subjects.find((s) => s.id === subjectId)?.name ?? 'Practice'
    const id = createSession({
      questionIds: matchingQuestions.map((q) => q.id),
      label: `${subjectName} Practice`,
      subjectId,
      chapterId: chapterId === 'all' ? undefined : chapterId,
    })
    navigate(ROUTES.student.practiceSession(id))
  }

  return (
    <PageContainer>
      <PageHeader title="Practice Questions" description="Sharpen your concepts with targeted practice across subjects and chapters." />

      <Tabs defaultValue="new">
        <TabsList>
          <TabsTrigger value="new">
            <Target className="ui-dropdown-item-icon" /> New Session
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="ui-dropdown-item-icon" /> Recent Sessions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Build your practice set</p>
              <Filter className="dashboard-card-icon" />
            </div>
            <div className="form-row" data-cols="3">
              <div className="form-field">
                <label className="form-label">Subject</label>
                <Select
                  value={subjectId}
                  onValueChange={(v) => {
                    setSubjectId(v)
                    setChapterId('all')
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="form-field">
                <label className="form-label">Chapter</label>
                <Select value={chapterId} onValueChange={setChapterId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Chapters</SelectItem>
                    {chapterOptions.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="form-field">
                <label className="form-label">Difficulty</label>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as DifficultyLevel | 'all')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <label className="checkbox-row">
              <Checkbox checked={previousYearOnly} onCheckedChange={(checked) => setPreviousYearOnly(checked === true)} />
              <span className="text-body">Previous year questions only</span>
            </label>

            <div className="card-footer">
              <span className="text-body">{matchingQuestions.length} questions match your filters</span>
              <Button onClick={startSession} disabled={matchingQuestions.length === 0}>
                Start Practice
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          {pastSessions.length === 0 ? (
            <EmptyState icon={FileQuestion} title="No practice sessions yet" description="Start your first practice session above." />
          ) : (
            <div className="form-section">
              {pastSessions.map((session) => {
                const answeredCount = Object.values(session.answers).filter((a) => a.isChecked).length
                return (
                  <div className="activity-item" key={session.id}>
                    <div className="activity-item-icon-wrap">
                      <Layers className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{session.label}</p>
                      <p className="activity-item-meta">
                        {answeredCount}/{session.questionIds.length} answered
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.practiceSession(session.id))}>
                      Resume
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
