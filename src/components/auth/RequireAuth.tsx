import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../API/AuthContext'
import { canAccess, type ModulePermissions } from '../../API/permissions'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  module?: keyof ModulePermissions
}

export default function RequireAuth({ children, module }: Props) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }

  if (module && !canAccess(user.role as Parameters<typeof canAccess>[0], module)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
