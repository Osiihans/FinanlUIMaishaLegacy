interface SkeletonProps {
  width?: string | number
  height?: string | number
  radius?: string | number
  style?: React.CSSProperties
}

export function Skeleton({ width = '100%', height = 16, radius = 6, style }: SkeletonProps) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: 'linear-gradient(90deg, var(--border) 25%, var(--light) 50%, var(--border) 75%)',
      backgroundSize: '400px 100%',
      animation: 'shimmer 1.4s infinite linear',
      ...style,
    }} />
  )
}

export function SkeletonCard() {
  return (
    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton width={120} height={12} />
        <Skeleton width={36} height={36} radius="50%" />
      </div>
      <Skeleton width={80} height={28} />
      <Skeleton width={140} height={10} />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <tr>
      {[100, 160, 80, 90, 70, 80, 60].map((w, i) => (
        <td key={i} style={{ padding: '13px 14px' }}>
          <Skeleton width={w} height={12} />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="table-wrap">
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => <SkeletonRow key={i} />)}
        </tbody>
      </table>
    </div>
  )
}
