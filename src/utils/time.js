export function formatCountdownShort(expiresAtIso) {
  const diffMs = Math.max(0, new Date(expiresAtIso) - new Date())
  const h = Math.floor(diffMs / 3_600_000)
  const m = Math.floor((diffMs % 3_600_000) / 60_000)
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m left`
}

export function formatShortDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatCountdownClock(expiresAtIso) {
  const diffMs = Math.max(0, new Date(expiresAtIso) - new Date())
  const h = Math.floor(diffMs / 3_600_000)
  const m = Math.floor((diffMs % 3_600_000) / 60_000)
  const s = Math.floor((diffMs % 60_000) / 1000)
  return `Ends in ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
