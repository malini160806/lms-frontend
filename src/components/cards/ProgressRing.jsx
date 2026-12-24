const RADIUS = 34
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ProgressRing({ percent, size = 84, label, trackClassName = 'progress-ring' }) {
  const offset = CIRCUMFERENCE - (Math.min(percent, 100) / 100) * CIRCUMFERENCE

  return (
    <div className={trackClassName} style={{ '--ring-size': `${size}px` }}>
      <svg viewBox="0 0 80 80" className="progress-ring__svg">
        <circle cx="40" cy="40" r={RADIUS} className="progress-ring__bg" />
        <circle
          cx="40"
          cy="40"
          r={RADIUS}
          className="progress-ring__fill"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="progress-ring__label">
        <span className="progress-ring__value">{percent}%</span>
        {label && <span className="progress-ring__caption">{label}</span>}
      </div>
    </div>
  )
}
