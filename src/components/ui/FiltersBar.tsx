import type { ReactNode } from 'react'

interface FiltersBarProps {
  children: ReactNode
  className?: string
}

export function FiltersBar({ children, className = '' }: FiltersBarProps) {
  return <div className={`filters-bar ${className}`}>{children}</div>
}

interface SearchInputProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  width?: number
}

export function SearchInput({ value, onChange, placeholder = 'Search…', width = 260 }: SearchInputProps) {
  return (
    <div className="filter-search-wrap" style={{ maxWidth: width }}>
      <span className="s-icon">
        <svg viewBox="0 0 24 24"><circle cx={11} cy={11} r={8}/><line x1={21} y1={21} x2={16.65} y2={16.65}/></svg>
      </span>
      <input
        className="filter-input"
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  )
}

interface SelectFilterProps {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  minWidth?: number
}

export function SelectFilter({ value, onChange, options, placeholder, minWidth = 160 }: SelectFilterProps) {
  return (
    <select
      className="filter-input"
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{ minWidth }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}
