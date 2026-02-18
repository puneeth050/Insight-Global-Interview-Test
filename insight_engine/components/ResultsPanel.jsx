import { useDispatch, useSelector } from 'react-redux'
import { useSubmitPromptMutation } from '../store/promptApi'
import { selectLastRequest, selectLastResponse, setLastResponse, setCurrentPage } from '../store/promptSlice'
import { useInsightFilters } from '../hooks/useInsightFilters'
import InsightRow from './InsightRow'
import InsightToolbar from './InsightToolbar'
import Pagination from './Pagination'

export default function ResultsPanel() {
  const dispatch     = useDispatch()
  const lastRequest  = useSelector(selectLastRequest)
  const lastResponse = useSelector(selectLastResponse)

  const [submitPrompt, { isLoading }] = useSubmitPromptMutation({
    fixedCacheKey: 'shared-prompt-submit',
  })

  const insights   = lastResponse?.data ?? []
  const pagination = lastResponse?.pagination ?? null

  const { searchRaw, search, sort, handleSearchChange, handleSortChange, results } =
    useInsightFilters(insights)

  const handlePageChange = async (newPage) => {
    if (!lastRequest) return
    dispatch(setCurrentPage(newPage))
    const result = await submitPrompt({ payload: lastRequest, page: newPage })
    if (result.data) dispatch(setLastResponse(result.data))
  }

  if (!lastResponse) return null

  return (
    <div className="results-panel">
      {lastResponse.contextId && (
        <div className="context-chip">
          <span className="context-chip-dot" />
          ctx · {lastResponse.contextId.slice(0, 14)}…
        </div>
      )}

      <InsightToolbar
        searchValue={searchRaw}
        onSearchChange={handleSearchChange}
        sort={sort}
        onSortChange={handleSortChange}
        resultCount={results.length}
        totalCount={insights.length}
      />

      {results.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">○</span>
          <p>{search ? 'No insights match your search.' : 'No insights returned.'}</p>
        </div>
      ) : (
        <div className="insight-list">
          {results.map((ins) => (
            <InsightRow key={ins.id} insight={ins} highlight={search} />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={handlePageChange} isLoading={isLoading} />
    </div>
  )
}
