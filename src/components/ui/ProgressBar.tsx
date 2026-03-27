interface ProgressBarProps {
  value: number
  max?: number
  color?: string
  height?: number
}

export default function ProgressBar({ value, max = 100, color = 'var(--accent)', height = 6 }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="progress-bar" style={{ height }}>
      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}
