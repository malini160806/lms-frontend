import type { BreadcrumbItemData } from '@/components/ui/breadcrumb'
import { ADMIN_NAV, FACULTY_NAV, STUDENT_NAV } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

const ROOTS: Record<'student' | 'admin' | 'faculty', { root: string; label: string }> = {
  student: { root: ROUTES.student.root, label: 'Dashboard' },
  admin: { root: ROUTES.admin.root, label: 'Dashboard' },
  faculty: { root: ROUTES.faculty.root, label: 'Dashboard' },
}

function buildLabelMap(portal: 'student' | 'admin' | 'faculty') {
  const groups = portal === 'student' ? STUDENT_NAV : portal === 'admin' ? ADMIN_NAV : FACULTY_NAV
  const map = new Map<string, string>()
  groups.forEach((g) => g.items.forEach((item) => map.set(item.to, item.label)))
  return map
}

function humanize(segment: string) {
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function buildBreadcrumbs(pathname: string, portal: 'student' | 'admin' | 'faculty'): BreadcrumbItemData[] {
  const labelMap = buildLabelMap(portal)
  const { root, label: rootLabel } = ROOTS[portal]
  const items: BreadcrumbItemData[] = [{ label: rootLabel, to: root }]

  const exactLabel = labelMap.get(pathname)
  if (exactLabel) {
    if (pathname !== root) items.push({ label: exactLabel, to: pathname })
    return items
  }

  const segments = pathname.replace(root, '').split('/').filter(Boolean)
  let cumulative = root
  segments.forEach((segment, idx) => {
    cumulative += `/${segment}`
    const known = labelMap.get(cumulative)
    const isLast = idx === segments.length - 1
    const looksLikeId = /^[a-z0-9-]+-\d|^[a-z0-9]{6,}$/i.test(segment) && !known
    const label = known ?? (looksLikeId ? 'Details' : humanize(segment))
    items.push({ label, to: isLast ? undefined : cumulative })
  })

  return items
}
