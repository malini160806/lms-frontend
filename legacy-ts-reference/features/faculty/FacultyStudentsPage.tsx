import { useMemo, useState } from 'react'
import { BarChart3, Flame, Target, Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/EmptyState'
import { StatCard } from '@/components/common/StatCard'
import { UserAvatar } from '@/components/common/UserAvatar'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { PerformanceLineChart } from '@/components/charts/PerformanceLineChart'
import { SubjectProgressChart } from '@/components/charts/SubjectProgressChart'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { getStudentAnalytics } from '@/data/analytics'
import type { FacultyProfile, StudentProfile } from '@/types'

export function FacultyStudentsPage() {
  const currentUser = useAuthStore((s) => s.currentUser) as FacultyProfile | null
  const batches = useAdminCatalogStore((s) => s.batches).filter((b) => currentUser?.assignedBatchIds.includes(b.id))
  const users = useUserAdminStore((s) => s.users)

  const studentIds = new Set(batches.flatMap((b) => b.studentIds))
  const myStudents = users.filter((u): u is StudentProfile => u.role === 'student' && studentIds.has(u.id))

  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(myStudents[0]?.id ?? '')

  const filteredStudents = myStudents.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
  const selectedStudent = myStudents.find((s) => s.id === selectedId)
  const analytics = useMemo(() => (selectedStudent ? getStudentAnalytics(selectedStudent.id) : null), [selectedStudent])
  const performanceTrend = analytics?.testPerformanceTrend.map((t) => ({ label: t.testName.slice(0, 12), value: t.percentage })) ?? []

  return (
    <PageContainer>
      <PageHeader title="Student Performance" description="Track learning progress and test performance for your students." />

      {myStudents.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Students enrolled in your assigned batches will appear here." />
      ) : (
        <div className="split-layout">
          <div className="form-section">
            <SearchInput value={search} onChange={setSearch} placeholder="Search students..." />
            <div className="form-section">
              {filteredStudents.map((student) => (
                <button
                  key={student.id}
                  className="activity-item"
                  data-active={student.id === selectedId ? 'true' : undefined}
                  onClick={() => setSelectedId(student.id)}
                >
                  <UserAvatar name={student.name} size="sm" />
                  <div>
                    <p className="activity-item-title">{student.name}</p>
                    <p className="activity-item-meta">{student.targetExam} {student.targetExamYear}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="form-section">
            {!selectedStudent || !analytics ? (
              <EmptyState title="Select a student" description="Choose a student to view their performance." />
            ) : (
              <>
                <div className="grid-responsive-3">
                  <StatCard label="Overall Progress" value={`${analytics.overallProgress}%`} icon={BarChart3} tone="info" />
                  <StatCard label="Study Streak" value={`${analytics.studyStreak} days`} icon={Flame} tone="warning" />
                  <StatCard label="Study Hours" value={`${analytics.totalStudyHours} hrs`} icon={Target} tone="success" />
                </div>
                <ChartContainer title="Test Performance Trend" height={240}>
                  <PerformanceLineChart data={performanceTrend} />
                </ChartContainer>
                <ChartContainer title="Subject-wise Progress" height={260}>
                  <SubjectProgressChart data={analytics.subjectProgress} />
                </ChartContainer>
                <div className="dashboard-card">
                  <p className="card-title">Strong Subjects</p>
                  <p className="card-subtitle">{analytics.strongSubjects.join(', ') || 'Not enough data yet'}</p>
                  <p className="card-title">Needs Improvement</p>
                  <p className="card-subtitle">{analytics.weakSubjects.join(', ') || 'Not enough data yet'}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  )
}
