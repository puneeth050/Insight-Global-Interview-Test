import Spinner from './Spinner'

export default function Pagination({ pagination, onPageChange, isLoading }) {
  if (!pagination || pagination.totalPages <= 1) return null

  const { page, totalPages, total, pageSize, hasNext, hasPrev } = pagination
  const from = (page - 1) * pageSize + 1
  const to   = Math.min(page * pageSize, total)

  return (
    <div className="pagination-wrap">
      <span className="pagination-info">Showing {from}–{to} of {total}</span>
      <div className="pagination-controls">
        <button
          className="btn btn-ghost btn-sm"
          disabled={!hasPrev || isLoading}
          onClick={() => onPageChange(page - 1)}
        >
          ← Prev
        </button>
        <div className="pagination-pages">
          {isLoading
            ? <Spinner size={12} />
            : <><span className="pagination-current">{page}</span><span className="pagination-sep">/</span><span className="pagination-total">{totalPages}</span></>
          }
        </div>
        <button
          className="btn btn-ghost btn-sm"
          disabled={!hasNext || isLoading}
          onClick={() => onPageChange(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  )
}
