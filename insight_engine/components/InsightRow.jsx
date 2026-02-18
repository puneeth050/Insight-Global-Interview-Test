import { memo, useMemo } from 'react'

function InsightRow({ insight, highlight }) {
  const titleHtml = useMemo(() => {
    if (!highlight?.trim()) return insight.title
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return insight.title.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>')
  }, [insight.title, highlight])

  return (
    <article className="insight-row fade-up">
      <div className="insight-meta">
        <span className="insight-category">{insight.category}</span>
        <span className="insight-lang">{insight.language.toUpperCase()}</span>
        <span className="insight-confidence">● {(insight.confidence * 100).toFixed(0)}%</span>
      </div>
      <h3 className="insight-title" dangerouslySetInnerHTML={{ __html: titleHtml }} />
      <p className="insight-content">{insight.content}</p>
      <div className="insight-footer">
        <span className="insight-id">#{insight.id.slice(-8)}</span>
        <span className="insight-date">{insight.createdAt ?? insight.created_at}</span>
      </div>
    </article>
  )
}

export default memo(InsightRow, (prev, next) =>
  prev.insight.id === next.insight.id && prev.highlight === next.highlight
)
