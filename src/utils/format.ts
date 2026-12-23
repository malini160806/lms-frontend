import { format, formatDistanceToNow } from 'date-fns'

export function formatDate(iso: string, pattern = 'dd MMM yyyy') {
  try {
    return format(new Date(iso), pattern)
  } catch {
    return iso
  }
}

export function formatDateTime(iso: string) {
  return formatDate(iso, 'dd MMM yyyy, hh:mm a')
}

export function formatRelativeTime(iso: string) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true })
  } catch {
    return iso
  }
}

export function formatDurationMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const hrs = Math.floor(minutes / 60)
  const rem = minutes % 60
  return rem === 0 ? `${hrs} hr` : `${hrs} hr ${rem} min`
}

export function formatSecondsAsClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  const pad = (n: number) => n.toString().padStart(2, '0')
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`
}

export function formatCurrencyINR(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-IN').format(n)
}

export function formatPercent(n: number) {
  return `${Math.round(n * 10) / 10}%`
}

export function truncate(text: string, length: number) {
  return text.length > length ? `${text.slice(0, length)}…` : text
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')
}
