import { useApp } from '../../store/AppContext'
import type { Notification } from '../../types'

const typeConfig = {
  alert: { bg: '#fef2f2', color: '#ef4444', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1={12} y1={9} x2={12} y2={13}/><line x1={12} y1={17} x2={12.01} y2={17}/></svg> },
  warning: { bg: '#fffbeb', color: '#f59e0b', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x={3} y={4} width={18} height={18} rx={2}/><line x1={16} y1={2} x2={16} y2={6}/><line x1={8} y1={2} x2={8} y2={6}/><line x1={3} y1={10} x2={21} y2={10}/></svg> },
  info: { bg: '#eff6ff', color: '#3b82f6', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><circle cx={12} cy={12} r={10}/><line x1={12} y1={8} x2={12} y2={12}/><line x1={12} y1={16} x2={12.01} y2={16}/></svg> },
  success: { bg: '#f0fdf4', color: '#10b981', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> },
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} minutes ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`
  return new Date(iso).toLocaleDateString()
}

export default function NotificationPanel() {
  const { state, toggleNotifPanel, markRead, markAllRead, unreadCount } = useApp()

  return (
    <>
      {/* backdrop */}
      {state.notifPanelOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 199 }}
          onClick={toggleNotifPanel}
        />
      )}

      <div className={`notif-panel ${state.notifPanelOpen ? 'open' : ''}`}>
        <div className="notif-panel-header">
          <div>
            <div className="card-title">Notifications</div>
            <div className="card-sub">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </div>
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-sm btn-ghost" onClick={markAllRead}>
              Mark all read
            </button>
          )}
        </div>

        {state.notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <div className="empty-title">No notifications</div>
            <div className="empty-sub">You're all caught up!</div>
          </div>
        ) : (
          state.notifications.map((n: Notification) => {
            const cfg = typeConfig[n.type] ?? typeConfig.info
            return (
              <div
                key={n.id}
                className={`notif-item ${!n.is_read ? 'unread' : ''}`}
                onClick={() => markRead(n.id)}
              >
                <div className="notif-icon" style={{ background: cfg.bg, color: cfg.color }}>
                  {cfg.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="activity-text">
                    <strong>{n.title}</strong> — {n.message}
                  </div>
                  <div className="activity-time">{timeAgo(n.created_at)}</div>
                </div>
                {!n.is_read && (
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 6 }} />
                )}
              </div>
            )
          })
        )}
      </div>
    </>
  )
}
