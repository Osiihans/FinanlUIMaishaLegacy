import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './store/AppContext'
import { AuthProvider } from './API/AuthContext'
import { ToastProvider } from './hooks/useToast'
import RequireAuth from './components/auth/RequireAuth'
import Layout from './components/layout/Layout'

// Auth pages
import LoginPage from './pages/Auth/LoginPage'
import RegisterPage from './pages/Auth/RegisterPage'
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage'
import ChangePasswordPage from './pages/Auth/ChangePasswordPage'

// App pages
import Dashboard from './pages/Dashboard/Dashboard'
import DeceasedManagement from './pages/Deceased/DeceasedManagement'
import QuickIntake from './pages/Deceased/QuickIntake'
import CaseTrackerManagement from './pages/CaseTracker/CaseTrackerManagement'
import CaseTrackerSingle from './pages/CaseTracker/CaseTrackerSingle'
import AutopsyManagement from './pages/Autopsy/AutopsyManagement'
import ColdRoomManagement from './pages/ColdRoom/ColdRoomManagement'
import FamilyManagement from './pages/Family/FamilyManagement'
import BillingManagement from './pages/Billing/BillingManagement'
import InventoryManagement from './pages/Inventory/InventoryManagement'
import TransportManagement from './pages/Transport/TransportManagement'
import StaffManagement from './pages/Staff/StaffManagement'
import ReleaseManagement from './pages/Release/ReleaseManagement'
import DocumentVault from './pages/Documents/DocumentVault'
import ScheduleManagement from './pages/Schedule/ScheduleManagement'
import ReportsAnalytics from './pages/Reports/ReportsAnalytics'
import AuditLog from './pages/AuditLog/AuditLog'
import PreparationManagement from './pages/Preparation/PreparationManagement'
import SettingsPage from './pages/Settings/SettingsPage'
import SMSCenter from './pages/Notifications/SMSCenter'
import NotFoundPage from './pages/NotFoundPage'
import ViewingManagement from './pages/Viewing/ViewingManagement'
import ComplianceReporting from './pages/Compliance/ComplianceReporting'
import EmbalmingRecords from './pages/Embalming/EmbalmingRecords'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppProvider>
        <Routes>
          {/* Public auth routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/change-password" element={<RequireAuth><ChangePasswordPage /></RequireAuth>} />

          {/* Protected app routes */}
          <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<RequireAuth module="dashboard"><Dashboard /></RequireAuth>} />
            <Route path="deceased" element={<RequireAuth module="deceased"><DeceasedManagement /></RequireAuth>} />
            <Route path="deceased/intake" element={<RequireAuth module="deceased"><QuickIntake /></RequireAuth>} />
            <Route path="deceased/quick" element={<RequireAuth module="deceased"><QuickIntake /></RequireAuth>} />
            <Route path="case-tracker" element={<RequireAuth module="case-tracker"><CaseTrackerManagement /></RequireAuth>} />
            <Route path="case-tracker/:id" element={<RequireAuth module="case-tracker"><CaseTrackerSingle /></RequireAuth>} />
            <Route path="autopsy" element={<RequireAuth module="autopsy"><AutopsyManagement /></RequireAuth>} />
            <Route path="cold-room" element={<RequireAuth module="cold-room"><ColdRoomManagement /></RequireAuth>} />
            <Route path="family" element={<RequireAuth module="family"><FamilyManagement /></RequireAuth>} />
            <Route path="billing" element={<RequireAuth module="billing"><BillingManagement /></RequireAuth>} />
            <Route path="inventory" element={<RequireAuth module="inventory"><InventoryManagement /></RequireAuth>} />
            <Route path="transport" element={<RequireAuth module="transport"><TransportManagement /></RequireAuth>} />
            <Route path="staff" element={<RequireAuth module="staff"><StaffManagement /></RequireAuth>} />
            <Route path="release" element={<RequireAuth module="release"><ReleaseManagement /></RequireAuth>} />
            <Route path="documents" element={<RequireAuth module="documents"><DocumentVault /></RequireAuth>} />
            <Route path="schedule" element={<RequireAuth module="schedule"><ScheduleManagement /></RequireAuth>} />
            <Route path="reports" element={<RequireAuth module="reports"><ReportsAnalytics /></RequireAuth>} />
            <Route path="audit-log" element={<RequireAuth module="audit-log"><AuditLog /></RequireAuth>} />
            <Route path="preparation" element={<RequireAuth module="preparation"><PreparationManagement /></RequireAuth>} />
            <Route path="settings" element={<RequireAuth module="settings"><SettingsPage /></RequireAuth>} />
            <Route path="notifications" element={<RequireAuth module="notifications"><SMSCenter /></RequireAuth>} />
            <Route path="viewing" element={<RequireAuth module="viewing"><ViewingManagement /></RequireAuth>} />
            <Route path="compliance" element={<RequireAuth module="compliance"><ComplianceReporting /></RequireAuth>} />
            <Route path="embalming" element={<RequireAuth module="embalming"><EmbalmingRecords /></RequireAuth>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        </AppProvider>
      </ToastProvider>
    </AuthProvider>
  )
}
