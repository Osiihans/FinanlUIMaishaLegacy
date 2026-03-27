import { useLocation, Outlet } from 'react-router-dom'
import { useEffect, useRef } from 'react'

export default function PageTransition() {
  const location = useLocation()
  const ref = useRef<HTMLDivElement>(null)
  const prevPath = useRef(location.pathname)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const isBack = false // could detect via history state if needed
    const fromX = isBack ? '-18px' : '18px'

    el.animate([
      { opacity: 0, transform: `translateX(${fromX})` },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 260, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'both' })

    prevPath.current = location.pathname
  }, [location.pathname])

  return (
    <div ref={ref} className="page-content">
      <Outlet />
    </div>
  )
}
