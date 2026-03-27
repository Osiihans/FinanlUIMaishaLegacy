import { useState, type ReactNode } from 'react'

interface Tab {
  id: string
  label: string
  count?: number
  content: ReactNode
}

interface TabsProps {
  tabs: Tab[]
  defaultTab?: string
  activeTab?: string
  onTabChange?: (id: string) => void
  className?: string
}

export default function Tabs({ tabs, defaultTab, activeTab: controlledTab, onTabChange, className = '' }: TabsProps) {
  const [internalActive, setInternalActive] = useState(defaultTab ?? tabs[0]?.id)
  const active = controlledTab ?? internalActive

  const setActive = (id: string) => {
    setInternalActive(id)
    onTabChange?.(id)
  }

  const current = tabs.find(t => t.id === active)

  return (
    <div className={className}>
      <div className="tabs-nav">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${active === tab.id ? 'active' : ''}`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span style={{ marginLeft: 5, fontSize: 12, color: active === tab.id ? 'var(--accent)' : 'var(--muted)' }}>
                ({tab.count})
              </span>
            )}
          </button>
        ))}
      </div>
      <div>{current?.content}</div>
    </div>
  )
}
