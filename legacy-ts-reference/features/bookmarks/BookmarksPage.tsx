import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bookmark, FileQuestion, FileText, Sigma, Trash2 } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { subjects } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { useBookmarkStore } from '@/stores/useBookmarkStore'
import { formatDate } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { BookmarkItem } from '@/types'

const TYPE_ICONS: Record<BookmarkItem['type'], typeof Bookmark> = {
  note: FileText,
  page: FileText,
  question: FileQuestion,
  formula: Sigma,
}

export function BookmarksPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const hydrateSeed = useBookmarkStore((s) => s.hydrateSeed)
  const items = useBookmarkStore((s) => s.items)
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark)

  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const studentId = currentUser?.id ?? 'student-1'
  const myBookmarks = useMemo(
    () =>
      items
        .filter((b) => b.studentId === studentId)
        .filter((b) => b.title.toLowerCase().includes(search.toLowerCase()))
        .filter((b) => subjectFilter === 'all' || b.subjectId === subjectFilter),
    [items, studentId, search, subjectFilter],
  )

  const subjectOptions = [{ value: 'all', label: 'All Subjects' }, ...subjects.map((s) => ({ value: s.id, label: s.name }))]

  function handleOpen(bookmark: BookmarkItem) {
    if (bookmark.type === 'question') {
      navigate(ROUTES.student.practice)
    } else {
      navigate(ROUTES.student.reader(bookmark.refId.replace('material-', '')))
    }
  }

  return (
    <PageContainer>
      <PageHeader title="Bookmarks" description="Quick access to your saved notes, pages, questions and formulas." />

      <div className="course-filter-bar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search bookmarks..." />
        <FilterDropdown label="Subject" options={subjectOptions} value={subjectFilter} onChange={setSubjectFilter} />
      </div>

      {myBookmarks.length === 0 ? (
        <EmptyState icon={Bookmark} title="No bookmarks yet" description="Bookmark notes, pages and questions to find them here." />
      ) : (
        <div className="form-section">
          {myBookmarks.map((bookmark) => {
            const Icon = TYPE_ICONS[bookmark.type]
            const subject = subjects.find((s) => s.id === bookmark.subjectId)
            return (
              <div className="activity-item" key={bookmark.id}>
                <div className="activity-item-icon-wrap">
                  <Icon className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">{bookmark.title}</p>
                  <p className="activity-item-meta">
                    {subject?.name ?? 'General'} &middot; {formatDate(bookmark.createdAt)}
                  </p>
                </div>
                <div className="table-toolbar-filters">
                  <Button variant="ghost" size="sm" onClick={() => handleOpen(bookmark)}>
                    Open
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => removeBookmark(bookmark.id)} aria-label="Remove bookmark">
                    <Trash2 className="ui-button-icon" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
