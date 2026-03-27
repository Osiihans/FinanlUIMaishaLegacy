interface AvatarProps {
  name: string
  size?: number
  color?: string
  className?: string
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

const palette = [
  'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  'linear-gradient(135deg,#10b981,#0ea5e9)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
  'linear-gradient(135deg,#0fc9b8,#3b82f6)',
  'linear-gradient(135deg,#ef4444,#c2410c)',
]

function getColor(name: string) {
  const idx = name.charCodeAt(0) % palette.length
  return palette[idx]
}

export default function Avatar({ name, size = 32, color, className = '' }: AvatarProps) {
  const fontSize = Math.round(size * 0.38)
  return (
    <div
      className={`avatar ${className}`}
      style={{
        width: size, height: size, fontSize,
        background: color ?? getColor(name),
        flexShrink: 0,
      }}
    >
      {getInitials(name)}
    </div>
  )
}
