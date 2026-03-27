import type { ReactNode } from 'react'
import { useCountUp, useInView } from '../../hooks/useAnimations'

type ColorVariant = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal'

interface StatCardProps {
  label: string
  value: string | number
  delta?: string
  deltaType?: 'up' | 'down' | 'neutral'
  color?: ColorVariant
  icon?: ReactNode
  onClick?: () => void
}

function AnimatedNumber({ value }: { value: number }) {
  const count = useCountUp(value, 900)
  return <>{count.toLocaleString()}</>
}

export default function StatCard({ label, value, delta, deltaType = 'neutral', color = 'teal', icon, onClick }: StatCardProps) {
  const { ref, inView } = useInView()
  const isNumeric = typeof value === 'number'

  return (
    <div
      ref={ref}
      className={`stat-card ${color}`}
      onClick={onClick}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.45s ease, transform 0.45s ease',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        {icon && <div className="stat-icon">{icon}</div>}
      </div>
      <div className="stat-value">
        {isNumeric && inView ? <AnimatedNumber value={value as number} /> : value}
      </div>
      {delta && <div className={`stat-delta ${deltaType}`}>{delta}</div>}
    </div>
  )
}
