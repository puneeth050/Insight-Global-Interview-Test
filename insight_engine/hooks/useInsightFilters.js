import { useState, useMemo, useCallback } from 'react'
import { useDebounce } from './useDebounce'

export const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'az',      label: 'A → Z'   },
  { value: 'za',      label: 'Z → A'   },
]

/**
 * Encapsulates client-side search and sort state for the insights list.
 * Search is debounced at 280ms. Filtered + sorted result is memoized.
 *
 * @param {Array} insights - current page of insight objects from the API
 */
export function useInsightFilters(insights = []) {
  const [searchRaw, setSearchRaw] = useState('')
  const [sort, setSort]           = useState('default')

  const search = useDebounce(searchRaw, 280)

  const handleSearchChange = useCallback((e) => {
    setSearchRaw(e.target.value)
  }, [])

  const handleSortChange = useCallback((value) => {
    setSort(value)
  }, [])

  const filtered = useMemo(() => {
    if (!search.trim()) return insights
    const q = search.toLowerCase()
    return insights.filter(
      (ins) =>
        ins.title.toLowerCase().includes(q)    ||
        ins.content.toLowerCase().includes(q)  ||
        ins.category.toLowerCase().includes(q)
    )
  }, [insights, search])

  const sorted = useMemo(() => {
    if (sort === 'az') return [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'za') return [...filtered].sort((a, b) => b.title.localeCompare(a.title))
    return filtered
  }, [filtered, sort])

  return {
    searchRaw,
    search,      // debounced — use this for highlight logic
    sort,
    handleSearchChange,
    handleSortChange,
    results: sorted,
  }
}