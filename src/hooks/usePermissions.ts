import { useAuth } from '../API/AuthContext'
import { canAccess, getPermissions, type ModulePermissions } from '../API/permissions'
import type { UserRole } from '../API/permissions'

export function usePermissions() {
  const { user } = useAuth()
  const role = (user?.role ?? 'security') as UserRole

  return {
    role,
    can: (module: keyof ModulePermissions) => canAccess(role, module),
    isFull: (module: keyof ModulePermissions) => canAccess(role, module) === 'full',
    permissions: getPermissions(role),
  }
}
