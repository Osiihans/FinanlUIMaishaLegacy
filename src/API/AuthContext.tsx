import { createContext, useContext, useState, type ReactNode } from 'react'
import { type UserRole, ROLE_DEPARTMENTS } from './permissions'
import { useAttendance } from '../hooks/useAttendance'
export type { UserRole }

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  department: string
  initials: string
  token: string
  facilityName?: string
  mustChangePassword?: boolean // true for temp-password staff
}

export interface StaffMemberAuth {
  id: string
  name: string
  email: string
  role: UserRole
  department: string
  tempPassword: string
  mustChangePassword: boolean
  createdAt: string
}

interface AuthContextValue {
  user: AuthUser | null
  staffList: StaffMemberAuth[]
  login: (email: string, password: string) => Promise<void>
  registerFacility: (data: FacilityRegisterData) => Promise<void>
  addStaff: (data: AddStaffData) => StaffMemberAuth
  removeStaff: (id: string) => void
  changePassword: (currentPw: string, newPw: string) => Promise<void>
  logout: () => void
  isLoading: boolean
  error: string | null
  clearError: () => void
}

export interface FacilityRegisterData {
  facility_name: string
  facility_type: string
  county: string
  sub_county?: string
  physical_address: string
  facility_phone: string
  license_number?: string
  kmpdc_number?: string
  capacity?: number
  owner_first_name: string
  owner_last_name: string
  owner_title?: string
  email: string
  phone: string
  password: string
}

export interface AddStaffData {
  first_name: string
  last_name: string
  email: string
  role: UserRole
  department: string
  temp_password: string
}

const AuthContext = createContext<AuthContextValue | null>(null)

// ── Local storage keys ──
const USERS_KEY = 'lazaro_users'
const SESSION_KEY = 'lazaro_session'
const STAFF_KEY = 'lazaro_staff'

interface StoredUser {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  department: string
  initials: string
  facilityName?: string
  mustChangePassword?: boolean
}

function loadUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') } catch { return [] }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function loadStaff(): StaffMemberAuth[] {
  try { return JSON.parse(localStorage.getItem(STAFF_KEY) ?? '[]') } catch { return [] }
}

function saveStaff(staff: StaffMemberAuth[]) {
  localStorage.setItem(STAFF_KEY, JSON.stringify(staff))
}

function hydrateSession(): AuthUser | null {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') } catch { return null }
}

function persistSession(user: AuthUser) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  localStorage.setItem('auth_token', user.token)
  localStorage.setItem('auth_user', JSON.stringify(user))
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
}

// Seed demo accounts for all roles
function seedDemo() {
  const users = loadUsers()
  if (users.length === 0) {
    const demos: StoredUser[] = [
      { id: 'demo-owner', name: 'Dr. M. Kariuki', email: 'admin@lazaro.co.ke', password: 'admin123', role: 'owner', department: 'Management', initials: 'MK', facilityName: 'Lazaro Mortuary' },
      { id: 'demo-sr-path', name: 'Dr. Susan Wanjiku', email: 'sr.path@lazaro.co.ke', password: 'demo123', role: 'senior_pathologist', department: 'Pathology', initials: 'SW' },
      { id: 'demo-path', name: 'Dr. Paul Ochieng', email: 'path@lazaro.co.ke', password: 'demo123', role: 'pathologist', department: 'Pathology', initials: 'PO' },
      { id: 'demo-tech', name: 'Amos Odhiambo', email: 'tech@lazaro.co.ke', password: 'demo123', role: 'technician', department: 'Mortuary Tech', initials: 'AO' },
      { id: 'demo-admin', name: 'Faith Njeri', email: 'admin.officer@lazaro.co.ke', password: 'demo123', role: 'admin_officer', department: 'Admin', initials: 'FN' },
      { id: 'demo-finance', name: 'Grace Mwangi', email: 'finance@lazaro.co.ke', password: 'demo123', role: 'finance', department: 'Finance', initials: 'GM' },
      { id: 'demo-transport', name: 'James Maina', email: 'transport@lazaro.co.ke', password: 'demo123', role: 'transport', department: 'Transport', initials: 'JM' },
      { id: 'demo-security', name: 'Peter Kamau', email: 'security@lazaro.co.ke', password: 'demo123', role: 'security', department: 'Security', initials: 'PK' },
    ]
    saveUsers(demos)
  }
}

seedDemo()

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(hydrateSession)
  const [staffList, setStaffList] = useState<StaffMemberAuth[]>(loadStaff)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { recordLogin, recordLogout } = useAttendance()

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(r => setTimeout(r, 600))

      // Try real API first
      try {
        const { default: api } = await import('./BaseApi')
        const res = await api.post<{ user: AuthUser; token: string }>('/auth/login', { email, password })
        const authUser = { ...res.data.user, token: res.data.token }
        persistSession(authUser)
        setUser(authUser)
        return
      } catch { /* fall through to local */ }

      const users = loadUsers()
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
      if (!found) throw new Error('Invalid email or password')

      const authUser: AuthUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
        department: found.department,
        initials: found.initials,
        facilityName: found.facilityName,
        mustChangePassword: found.mustChangePassword,
        token: 'local-' + Date.now(),
      }
      persistSession(authUser)
      setUser(authUser)
      recordLogin(authUser.id, authUser.name, authUser.department, authUser.role)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const registerFacility = async (data: FacilityRegisterData) => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(r => setTimeout(r, 700))

      // Try real API
      try {
        const { default: api } = await import('./BaseApi')
        const res = await api.post<{ user: AuthUser; token: string }>('/auth/register-facility', data)
        const authUser = { ...res.data.user, token: res.data.token }
        persistSession(authUser)
        setUser(authUser)
        return
      } catch { /* fall through */ }

      const users = loadUsers()
      if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
        throw new Error('An account with this email already exists')
      }

      const initials = (data.owner_first_name[0] + data.owner_last_name[0]).toUpperCase()
      const newUser: StoredUser = {
        id: 'u' + Date.now(),
        name: `${data.owner_first_name} ${data.owner_last_name}`,
        email: data.email,
        password: data.password,
        role: 'owner',
        department: ROLE_DEPARTMENTS['owner'],
        initials,
        facilityName: data.facility_name,
      }
      users.push(newUser)
      saveUsers(users)

      const authUser: AuthUser = { ...newUser, token: 'local-' + Date.now() }
      persistSession(authUser)
      setUser(authUser)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  const addStaff = (data: AddStaffData): StaffMemberAuth => {
    const initials = (data.first_name[0] + data.last_name[0]).toUpperCase()
    const name = `${data.first_name} ${data.last_name}`

    // Add to users store so they can log in
    const users = loadUsers()
    const id = 'staff-' + Date.now()
    users.push({
      id,
      name,
      email: data.email,
      password: data.temp_password,
      role: data.role,
      department: data.department,
      initials,
      mustChangePassword: true,
    })
    saveUsers(users)

    const staffMember: StaffMemberAuth = {
      id,
      name,
      email: data.email,
      role: data.role,
      department: data.department,
      tempPassword: data.temp_password,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
    }

    const updated = [...staffList, staffMember]
    setStaffList(updated)
    saveStaff(updated)
    return staffMember
  }

  const removeStaff = (id: string) => {
    const updated = staffList.filter(s => s.id !== id)
    setStaffList(updated)
    saveStaff(updated)
    // Also remove from users
    const users = loadUsers().filter(u => u.id !== id)
    saveUsers(users)
  }

  const changePassword = async (currentPw: string, newPw: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await new Promise(r => setTimeout(r, 500))
      if (!user) throw new Error('Not logged in')

      const users = loadUsers()
      const idx = users.findIndex(u => u.id === user.id)
      if (idx === -1) throw new Error('User not found')
      if (users[idx].password !== currentPw) throw new Error('Current password is incorrect')

      users[idx].password = newPw
      users[idx].mustChangePassword = false
      saveUsers(users)

      const updated = { ...user, mustChangePassword: false }
      persistSession(updated)
      setUser(updated)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to change password')
      throw e
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    if (user) recordLogout(user.id)
    clearSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user, staffList,
      login, registerFacility, addStaff, removeStaff, changePassword,
      logout, isLoading, error, clearError: () => setError(null),
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
