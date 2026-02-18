import { useState, useMemo, useCallback, useRef, useEffect, createContext, useContext, useReducer } from "react";

// ─────────────────────────────────────────────────────────────
// DESIGN SYSTEM — Tokens & Globals
// ─────────────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --surface: #111118;
    --surface2: #181824;
    --border: #2a2a3a;
    --border-accent: #4a3fff;
    --text: #e8e8f0;
    --text-muted: #6b6b80;
    --accent: #4a3fff;
    --accent-glow: rgba(74, 63, 255, 0.3);
    --green: #22c55e;
    --amber: #f59e0b;
    --red: #ef4444;
    --font-display: 'Syne', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;
    --radius: 8px;
    --radius-lg: 14px;
    --transition: 180ms ease;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-mono);
    min-height: 100vh;
    line-height: 1.6;
  }

  input, select, textarea, button {
    font-family: var(--font-mono);
  }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--surface); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  .app {
    max-width: 1000px;
    margin: 0 auto;
    padding: 40px 24px 80px;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 56px;
  }
  .header-dot {
    width: 10px; height: 10px;
    background: var(--accent);
    border-radius: 50%;
    box-shadow: 0 0 12px var(--accent-glow);
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.6; transform: scale(0.85); }
  }
  .header-title {
    font-family: var(--font-display);
    font-size: 1.1rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .header-badge {
    margin-left: auto;
    font-size: 0.65rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
    border: 1px solid var(--border-accent);
    padding: 3px 10px;
    border-radius: 100px;
  }

  /* Card */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 28px;
    margin-bottom: 24px;
  }
  .card-title {
    font-family: var(--font-display);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .card-title::before {
    content: '';
    display: inline-block;
    width: 3px; height: 14px;
    background: var(--accent);
    border-radius: 2px;
  }

  /* Form */
  .form-group { margin-bottom: 20px; }
  .form-label {
    display: block;
    font-size: 0.7rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 8px;
  }
  .form-input, .form-select {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 12px 14px;
    border-radius: var(--radius);
    font-size: 0.85rem;
    outline: none;
    transition: border-color var(--transition), box-shadow var(--transition);
    appearance: none;
  }
  .form-input:focus, .form-select:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-glow);
  }
  .form-input.error, .form-select.error {
    border-color: var(--red);
  }
  .form-textarea {
    resize: vertical;
    min-height: 100px;
  }
  .form-error {
    font-size: 0.7rem;
    color: var(--red);
    margin-top: 5px;
    letter-spacing: 0.03em;
  }
  .form-hint {
    font-size: 0.68rem;
    color: var(--text-muted);
    margin-top: 5px;
  }

  /* Select wrapper */
  .select-wrapper {
    position: relative;
  }
  .select-wrapper::after {
    content: '▾';
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    pointer-events: none;
    font-size: 0.8rem;
  }

  /* Button */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    border-radius: var(--radius);
    border: none;
    cursor: pointer;
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    transition: all var(--transition);
  }
  .btn-primary {
    background: var(--accent);
    color: #fff;
    box-shadow: 0 4px 20px var(--accent-glow);
  }
  .btn-primary:hover:not(:disabled) {
    background: #5a4fff;
    transform: translateY(-1px);
    box-shadow: 0 6px 24px var(--accent-glow);
  }
  .btn-primary:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    transform: none;
  }
  .btn-ghost {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border);
  }
  .btn-ghost:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--text);
  }
  .btn-ghost:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-sm { padding: 7px 14px; font-size: 0.7rem; }

  /* Status banners */
  .banner {
    border-radius: var(--radius);
    padding: 14px 18px;
    font-size: 0.82rem;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 20px;
  }
  .banner-icon { font-size: 1.1rem; flex-shrink: 0; margin-top: 1px; }
  .banner-text { flex: 1; }
  .banner-title { font-weight: 600; margin-bottom: 2px; }
  .banner-success { background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.3); color: var(--green); }
  .banner-warn { background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.3); color: var(--amber); }
  .banner-error { background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.3); color: var(--red); }

  /* Search + Sort bar */
  .toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
  .toolbar-search {
    flex: 1;
    min-width: 200px;
    position: relative;
  }
  .toolbar-search input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 9px 14px 9px 36px;
    border-radius: var(--radius);
    font-size: 0.82rem;
    outline: none;
    transition: border-color var(--transition);
  }
  .toolbar-search input:focus { border-color: var(--accent); }
  .toolbar-search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    font-size: 0.85rem;
    pointer-events: none;
  }
  .sort-btn {
    padding: 9px 14px;
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text-muted);
    border-radius: var(--radius);
    cursor: pointer;
    font-size: 0.72rem;
    font-family: var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    transition: all var(--transition);
    white-space: nowrap;
  }
  .sort-btn:hover, .sort-btn.active {
    border-color: var(--accent);
    color: var(--text);
  }
  .sort-btn.active {
    background: rgba(74, 63, 255, 0.1);
  }

  /* Insights table */
  .insight-list { display: flex; flex-direction: column; gap: 10px; }
  .insight-row {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 16px 18px;
    transition: border-color var(--transition);
    cursor: default;
  }
  .insight-row:hover { border-color: var(--border-accent); }
  .insight-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
  .insight-category {
    font-size: 0.62rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
    border: 1px solid rgba(74, 63, 255, 0.35);
    padding: 2px 8px;
    border-radius: 100px;
  }
  .insight-lang {
    font-size: 0.62rem;
    color: var(--text-muted);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .insight-confidence {
    margin-left: auto;
    font-size: 0.68rem;
    color: var(--green);
  }
  .insight-title {
    font-family: var(--font-display);
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 6px;
    line-height: 1.4;
  }
  .insight-content {
    font-size: 0.78rem;
    color: var(--text-muted);
    line-height: 1.6;
  }

  /* Pagination */
  .pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .pagination-info {
    font-size: 0.72rem;
    color: var(--text-muted);
    letter-spacing: 0.04em;
  }
  .pagination-controls { display: flex; gap: 6px; align-items: center; }
  .page-num {
    font-size: 0.7rem;
    color: var(--text-muted);
    padding: 0 6px;
    letter-spacing: 0.06em;
  }

  /* Empty / loading states */
  .empty-state {
    text-align: center;
    padding: 48px 20px;
    color: var(--text-muted);
    font-size: 0.82rem;
  }
  .empty-icon { font-size: 2rem; margin-bottom: 12px; opacity: 0.5; }

  .spinner {
    display: inline-block;
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    flex-shrink: 0;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Divider */
  .divider {
    border: none;
    border-top: 1px solid var(--border);
    margin: 24px 0;
  }

  /* Fade in */
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .fade-in { animation: fadeIn 0.25s ease forwards; }

  /* Context ID chip */
  .context-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.65rem;
    color: var(--text-muted);
    letter-spacing: 0.06em;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 100px;
    padding: 3px 10px;
  }
  .context-chip-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: var(--green);
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 12px;
    align-items: end;
  }

  @media (max-width: 600px) {
    .form-row { grid-template-columns: 1fr; }
    .toolbar { flex-direction: column; }
  }
`;

// ─────────────────────────────────────────────────────────────
// VALIDATION (Zod-like schema, hand-rolled for zero deps)
// ─────────────────────────────────────────────────────────────
const SUPPORTED_LANGS = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ja", label: "Japanese" },
  { code: "zh", label: "Chinese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
];

function validateForm(values) {
  const errors = {};
  if (!values.prompt || values.prompt.trim().length === 0) {
    errors.prompt = "Prompt is required.";
  } else if (values.prompt.trim().length < 3) {
    errors.prompt = "Prompt must be at least 3 characters.";
  } else if (values.prompt.length > 2000) {
    errors.prompt = "Prompt cannot exceed 2000 characters.";
  }
  if (!values.targetLanguage) {
    errors.targetLanguage = "Target language is required.";
  } else if (!SUPPORTED_LANGS.find((l) => l.code === values.targetLanguage)) {
    errors.targetLanguage = "Unsupported language selected.";
  }
  return errors;
}

function isFormValid(values) {
  return Object.keys(validateForm(values)).length === 0;
}

// ─────────────────────────────────────────────────────────────
// MOCK API  (simulates backend — swap with real fetch for prod)
// ─────────────────────────────────────────────────────────────
const VAGUE_TERMS = new Set(["stuff", "things", "something", "anything", "idk", "dunno", "whatever"]);

function needsClarification(prompt) {
  const trimmed = prompt.trim();
  if (trimmed.length < 5) return true;
  const words = trimmed.toLowerCase().split(/\s+/);
  if (words.some((w) => VAGUE_TERMS.has(w))) return true;
  const meaningful = words.filter((w) => w.length > 2);
  if (meaningful.length < 2) return true;
  return false;
}

const TOPICS = [
  "Market Trends","Consumer Behavior","Competitive Landscape","Technology Adoption",
  "Risk Assessment","Opportunity Analysis","Regulatory Impact","Supply Chain",
  "Customer Sentiment","Growth Forecast","Brand Positioning","Digital Transformation",
  "Sustainability Metrics","Talent Acquisition","Revenue Streams",
];

let _idCounter = 0;
function generateInsights(prompt, language) {
  return TOPICS.map((topic, i) => ({
    id: `ins-${++_idCounter}-${i}`,
    title: `${topic}: ${prompt.length > 28 ? prompt.slice(0, 28) + "…" : prompt}`,
    content: `Based on analysis of "${prompt}", the ${topic.toLowerCase()} dimension shows notable patterns. Data processed in ${language.toUpperCase()} context reveals actionable opportunities and risks for stakeholders to evaluate in their strategic planning.`,
    language,
    confidence: +(0.6 + (i % 5) * 0.08).toFixed(2),
    category: topic,
    createdAt: "2025-06-01",
  }));
}

const PAGE_SIZE = 10;

async function mockApiCall({ prompt, targetLanguage, contextId, page = 1 }) {
  // Simulate network latency
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 500));

  // Simulate 10% server error for demo
  // (disabled for better UX — uncomment to test error path)
  // if (Math.random() < 0.1) throw { error: "SERVER_ERROR", message: "Upstream service unavailable." };

  if (!prompt?.trim()) {
    throw { error: "INVALID_PROMPT", message: "Prompt cannot be blank." };
  }

  const supported = SUPPORTED_LANGS.map((l) => l.code);
  if (!supported.includes(targetLanguage)) {
    throw { error: "INVALID_LANGUAGE", message: "Target language is not supported." };
  }

  if (needsClarification(prompt)) {
    return {
      status: "NEEDS_CLARIFICATION",
      message: "Your prompt is too vague. Please provide more context so we can generate meaningful insights.",
    };
  }

  const all = generateInsights(prompt, targetLanguage);
  const total = all.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * PAGE_SIZE;
  const data = all.slice(start, start + PAGE_SIZE);

  return {
    status: "SUCCESS",
    data,
    pagination: {
      page: safePage,
      pageSize: PAGE_SIZE,
      total,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    },
    contextId: contextId || `ctx-${Date.now()}`,
  };
}

// ─────────────────────────────────────────────────────────────
// GLOBAL STATE  (RTK Query pattern — useReducer + Context)
// ─────────────────────────────────────────────────────────────
const initialState = {
  // Request history (acts like RTK Query cache)
  queries: {},       // key → { status, request, response, error }
  activeKey: null,
};

function stateReducer(state, action) {
  switch (action.type) {
    case "QUERY_START": {
      const { key, request } = action;
      return {
        ...state,
        activeKey: key,
        queries: {
          ...state.queries,
          [key]: { status: "loading", request, response: null, error: null },
        },
      };
    }
    case "QUERY_SUCCESS": {
      const { key, response } = action;
      return {
        ...state,
        queries: {
          ...state.queries,
          [key]: { ...state.queries[key], status: "success", response },
        },
      };
    }
    case "QUERY_ERROR": {
      const { key, error } = action;
      return {
        ...state,
        queries: {
          ...state.queries,
          [key]: { ...state.queries[key], status: "error", error },
        },
      };
    }
    case "SET_ACTIVE": {
      return { ...state, activeKey: action.key };
    }
    default:
      return state;
  }
}

const StoreCtx = createContext(null);
function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(stateReducer, initialState);
  return <StoreCtx.Provider value={{ state, dispatch }}>{children}</StoreCtx.Provider>;
}
function useStore() { return useContext(StoreCtx); }

// ─────────────────────────────────────────────────────────────
// CUSTOM HOOKS
// ─────────────────────────────────────────────────────────────

/** RTK Query–style mutation hook */
function useSubmitPrompt() {
  const { dispatch } = useStore();
  const [localStatus, setLocalStatus] = useState("idle"); // idle | loading | done

  const submit = useCallback(async (formValues, page = 1) => {
    const key = `${formValues.prompt.trim().slice(0, 40)}_${formValues.targetLanguage}_p${page}`;

    dispatch({ type: "QUERY_START", key, request: { ...formValues, page } });
    setLocalStatus("loading");

    try {
      const result = await mockApiCall({ ...formValues, page });
      dispatch({ type: "QUERY_SUCCESS", key, response: result });
      setLocalStatus("done");
      return { key, result };
    } catch (err) {
      const error = err?.error ? err : { error: "NETWORK_ERROR", message: "Request failed. Please try again." };
      dispatch({ type: "QUERY_ERROR", key, error });
      setLocalStatus("done");
      return { key, error };
    }
  }, [dispatch]);

  return { submit, localStatus };
}

/** Debounce hook */
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Form state hook with validation */
function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validateForm(values), [values]);
  const valid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  const handleChange = useCallback((field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
  }, []);

  const handleBlur = useCallback((field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
  }, []);

  const reset = useCallback(() => {
    setValues(initial);
    setTouched({});
  }, [initial]);

  const visibleErrors = useMemo(() => {
    return Object.fromEntries(
      Object.entries(errors).filter(([k]) => touched[k])
    );
  }, [errors, touched]);

  return { values, errors: visibleErrors, valid, handleChange, handleBlur, reset };
}

// ─────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────

/** Insight row — memoized to prevent re-render on search/sort */
const InsightRow = ({ insight, highlight }) => {
  const titleHtml = useMemo(() => {
    if (!highlight) return insight.title;
    const re = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return insight.title.replace(re, "<mark style='background:rgba(74,63,255,0.3);color:#fff;border-radius:2px;padding:0 2px'>$1</mark>");
  }, [insight.title, highlight]);

  return (
    <div className="insight-row fade-in">
      <div className="insight-meta">
        <span className="insight-category">{insight.category}</span>
        <span className="insight-lang">{insight.language}</span>
        <span className="insight-confidence">⬤ {(insight.confidence * 100).toFixed(0)}%</span>
      </div>
      <div
        className="insight-title"
        dangerouslySetInnerHTML={{ __html: titleHtml }}
      />
      <div className="insight-content">{insight.content}</div>
    </div>
  );
};

const MemoInsightRow = React.memo ? React.memo(InsightRow, (prev, next) => (
  prev.insight.id === next.insight.id && prev.highlight === next.highlight
)) : InsightRow;

/** Results panel */
function ResultsPanel({ response }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default"); // default | az | za
  const [page, setPage] = useState(1);
  const { submit } = useSubmitPrompt();
  const { state } = useStore();
  const activeQuery = state.queries[state.activeKey];
  const activeRequest = activeQuery?.request;

  const debouncedSearch = useDebounce(search, 280);

  // Client-side filter + sort on current page data
  const insights = response.data || [];

  const filtered = useMemo(() => {
    if (!debouncedSearch.trim()) return insights;
    const q = debouncedSearch.toLowerCase();
    return insights.filter(
      (ins) =>
        ins.title.toLowerCase().includes(q) ||
        ins.content.toLowerCase().includes(q) ||
        ins.category.toLowerCase().includes(q)
    );
  }, [insights, debouncedSearch]);

  const sorted = useMemo(() => {
    if (sort === "az") return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "za") return [...filtered].sort((a, b) => b.title.localeCompare(a.title));
    return filtered;
  }, [filtered, sort]);

  const { pagination } = response;
  const isLoading = activeQuery?.status === "loading";

  const handlePageChange = useCallback(async (newPage) => {
    if (!activeRequest) return;
    setPage(newPage);
    await submit(activeRequest, newPage);
  }, [activeRequest, submit]);

  return (
    <div className="card fade-in">
      <div className="card-title">
        Insights
        {response.contextId && (
          <span className="context-chip" style={{ marginLeft: "auto", fontFamily: "var(--font-mono)" }}>
            <span className="context-chip-dot" />
            {response.contextId.slice(0, 12)}…
          </span>
        )}
      </div>

      <div className="toolbar">
        <div className="toolbar-search">
          <span className="toolbar-search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search insights…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {["default", "az", "za"].map((s) => (
          <button
            key={s}
            className={`sort-btn${sort === s ? " active" : ""}`}
            onClick={() => setSort(s)}
          >
            {s === "default" ? "Default" : s === "az" ? "A → Z" : "Z → A"}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">○</div>
          {debouncedSearch ? "No insights match your search." : "No insights returned."}
        </div>
      ) : (
        <div className="insight-list">
          {sorted.map((ins) => (
            <MemoInsightRow key={ins.id} insight={ins} highlight={debouncedSearch} />
          ))}
        </div>
      )}

      {pagination && (
        <div className="pagination">
          <span className="pagination-info">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
          </span>
          <div className="pagination-controls">
            <button
              className="btn btn-ghost btn-sm"
              disabled={!pagination.hasPrev || isLoading}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              ← Prev
            </button>
            <span className="page-num">{pagination.page}</span>
            <button
              className="btn btn-ghost btn-sm"
              disabled={!pagination.hasNext || isLoading}
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Prompt form */
function PromptForm() {
  const { submit, localStatus } = useSubmitPrompt();
  const { state } = useStore();
  const isLoading = localStatus === "loading";

  const form = useForm({ prompt: "", targetLanguage: "en" });

  const handleSubmit = useCallback(async () => {
    if (!form.valid || isLoading) return;
    await submit(form.values, 1);
  }, [form.valid, form.values, isLoading, submit]);

  const activeQuery = state.activeKey ? state.queries[state.activeKey] : null;

  return (
    <>
      <div className="card">
        <div className="card-title">Submit Prompt</div>

        <div className="form-group">
          <label className="form-label">Prompt</label>
          <textarea
            className={`form-input form-textarea${form.errors.prompt ? " error" : ""}`}
            placeholder="Describe what you'd like to analyse…"
            value={form.values.prompt}
            onChange={form.handleChange("prompt")}
            onBlur={form.handleBlur("prompt")}
            rows={4}
          />
          {form.errors.prompt && <div className="form-error">{form.errors.prompt}</div>}
          <div className="form-hint">Tip: be specific — vague prompts will trigger a clarification request.</div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Target Language</label>
            <div className="select-wrapper">
              <select
                className={`form-select${form.errors.targetLanguage ? " error" : ""}`}
                value={form.values.targetLanguage}
                onChange={form.handleChange("targetLanguage")}
                onBlur={form.handleBlur("targetLanguage")}
              >
                {SUPPORTED_LANGS.map((l) => (
                  <option key={l.code} value={l.code}>{l.label} ({l.code})</option>
                ))}
              </select>
            </div>
            {form.errors.targetLanguage && <div className="form-error">{form.errors.targetLanguage}</div>}
          </div>

          <button
            className="btn btn-primary"
            disabled={!form.valid || isLoading}
            onClick={handleSubmit}
          >
            {isLoading ? <><span className="spinner" /> Analysing…</> : "Submit →"}
          </button>
        </div>
      </div>

      {/* Response banner */}
      {activeQuery && !isLoading && activeQuery.status === "error" && (
        <div className="banner banner-error fade-in">
          <span className="banner-icon">✕</span>
          <div className="banner-text">
            <div className="banner-title">{activeQuery.error?.error || "Error"}</div>
            <div>{activeQuery.error?.message}</div>
          </div>
        </div>
      )}

      {activeQuery && !isLoading && activeQuery.status === "success" && activeQuery.response.status === "NEEDS_CLARIFICATION" && (
        <div className="banner banner-warn fade-in">
          <span className="banner-icon">⚠</span>
          <div className="banner-text">
            <div className="banner-title">More detail needed</div>
            <div>{activeQuery.response.message}</div>
          </div>
        </div>
      )}

      {activeQuery && activeQuery.status === "success" && activeQuery.response.status === "SUCCESS" && (
        <ResultsPanel response={activeQuery.response} />
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────
export default function App() {
  return (
    <StoreProvider>
      <style>{STYLE}</style>
      <div className="app">
        <header className="header">
          <div className="header-dot" />
          <h1 className="header-title">Insight Engine</h1>
          <span className="header-badge">v1.0</span>
        </header>

        <PromptForm />
      </div>
    </StoreProvider>
  );
}