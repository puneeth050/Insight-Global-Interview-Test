const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'az',      label: 'A → Z'   },
  { value: 'za',      label: 'Z → A'   },
]

export default function InsightToolbar({ searchValue, onSearchChange, sort, onSortChange, resultCount, totalCount }) {
  return (
    <div className="toolbar">
      <div className="toolbar-search-wrap">
        <span className="toolbar-search-icon" aria-hidden>⌕</span>
        <input
          type="text"
          className="toolbar-search-input"
          placeholder="Search insights…"
          value={searchValue}
          onChange={onSearchChange}
          aria-label="Search insights"
        />
        {searchValue && (
          <span className="toolbar-result-count">{resultCount}/{totalCount}</span>
        )}
      </div>
      <div className="sort-group" role="group" aria-label="Sort order">
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`sort-btn${sort === opt.value ? ' active' : ''}`}
            onClick={() => onSortChange(opt.value)}
            aria-pressed={sort === opt.value}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
