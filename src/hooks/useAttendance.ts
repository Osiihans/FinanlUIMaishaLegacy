import { useState, useCallback } from 'react'
import type { AttendanceRecord, AttendanceStatus } from '../types'

const STORE_KEY = 'lazaro_attendance'

function load(): AttendanceRecord[] {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]') } catch { return [] }
}
function save(records: AttendanceRecord[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(records))
}

function today() { return new Date().toISOString().split('T')[0] }

function durationMinutes(clockIn: string, clockOut: string) {
  return Math.round((new Date(clockOut).getTime() - new Date(clockIn).getTime()) / 60000)
}

function deriveStatus(clockIn: string, shiftStart = '08:00'): AttendanceStatus {
  const [h, m] = shiftStart.split(':').map(Number)
  const expected = new Date(clockIn)
  expected.setHours(h, m, 0, 0)
  const diff = new Date(clockIn).getTime() - expected.getTime()
  return diff > 15 * 60 * 1000 ? 'Late' : 'Present'
}

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>(load)

  const refresh = useCallback(() => setRecords(load()), [])

  /** Called automatically on login */
  const recordLogin = useCallback((staffId: string, staffName: string, department: string, role: string) => {
    const all = load()
    const todayStr = today()
    // Don't double-record same day
    if (all.find(r => r.staff_id === staffId && r.date === todayStr)) {
      setRecords(all)
      return
    }
    const now = new Date().toISOString()
    const rec: AttendanceRecord = {
      id: `att-${staffId}-${Date.now()}`,
      staff_id: staffId,
      staff_name: staffName,
      department,
      role,
      date: todayStr,
      clock_in: now,
      status: deriveStatus(now),
      recorded_by: 'system',
    }
    const updated = [rec, ...all]
    save(updated)
    setRecords(updated)
  }, [])

  /** Called automatically on logout */
  const recordLogout = useCallback((staffId: string) => {
    const all = load()
    const todayStr = today()
    const now = new Date().toISOString()
    const updated = all.map(r => {
      if (r.staff_id === staffId && r.date === todayStr && !r.clock_out) {
        return {
          ...r,
          clock_out: now,
          duration_minutes: r.clock_in ? durationMinutes(r.clock_in, now) : undefined,
        }
      }
      return r
    })
    save(updated)
    setRecords(updated)
  }, [])

  /** Manual clock-in (admin override) */
  const clockIn = useCallback((staffId: string, staffName: string, department: string, role: string, notes?: string) => {
    const all = load()
    const todayStr = today()
    const existing = all.find(r => r.staff_id === staffId && r.date === todayStr)
    const now = new Date().toISOString()
    let updated: AttendanceRecord[]
    if (existing) {
      updated = all.map(r => r.id === existing.id ? { ...r, clock_in: now, status: deriveStatus(now), notes } : r)
    } else {
      const rec: AttendanceRecord = {
        id: `att-${staffId}-${Date.now()}`,
        staff_id: staffId, staff_name: staffName, department, role,
        date: todayStr, clock_in: now, status: deriveStatus(now),
        notes, recorded_by: 'admin',
      }
      updated = [rec, ...all]
    }
    save(updated)
    setRecords(updated)
  }, [])

  /** Manual clock-out (admin override) */
  const clockOut = useCallback((staffId: string) => {
    const all = load()
    const todayStr = today()
    const now = new Date().toISOString()
    const updated = all.map(r => {
      if (r.staff_id === staffId && r.date === todayStr) {
        return { ...r, clock_out: now, duration_minutes: r.clock_in ? durationMinutes(r.clock_in, now) : undefined }
      }
      return r
    })
    save(updated)
    setRecords(updated)
  }, [])

  /** Mark absent */
  const markAbsent = useCallback((staffId: string, staffName: string, department: string, role: string, notes?: string) => {
    const all = load()
    const todayStr = today()
    if (all.find(r => r.staff_id === staffId && r.date === todayStr)) {
      const updated = all.map(r => r.staff_id === staffId && r.date === todayStr ? { ...r, status: 'Absent' as AttendanceStatus, notes } : r)
      save(updated); setRecords(updated); return
    }
    const rec: AttendanceRecord = {
      id: `att-${staffId}-${Date.now()}`,
      staff_id: staffId, staff_name: staffName, department, role,
      date: todayStr, status: 'Absent', notes, recorded_by: 'admin',
    }
    const updated = [rec, ...all]
    save(updated); setRecords(updated)
  }, [])

  const todayRecords = records.filter(r => r.date === today())
  const presentToday = todayRecords.filter(r => r.status === 'Present' || r.status === 'Late').length
  const lateToday = todayRecords.filter(r => r.status === 'Late').length
  const absentToday = todayRecords.filter(r => r.status === 'Absent').length
  const clockedOutToday = todayRecords.filter(r => r.clock_out).length

  return {
    records, todayRecords, refresh,
    recordLogin, recordLogout,
    clockIn, clockOut, markAbsent,
    presentToday, lateToday, absentToday, clockedOutToday,
  }
}
