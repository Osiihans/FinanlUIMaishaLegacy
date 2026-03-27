import { useState, useMemo } from 'react'

export function useSearch<T>(
  items: T[],
  searchKeys: (keyof T | ((item: T) => string))[]
) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return items
    const q = query.toLowerCase()
    return items.filter(item =>
      searchKeys.some(key => {
        const val = typeof key === 'function'
          ? key(item)
          : String(item[key] ?? '')
        return val.toLowerCase().includes(q)
      })
    )
  }, [items, query, searchKeys])

  return { query, setQuery, filtered }
}
