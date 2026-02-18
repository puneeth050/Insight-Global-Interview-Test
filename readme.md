# Insight Engine — Full-Stack Assessment

A full-stack AI middleware application: **Next.js frontend** + **FastAPI backend**.

---

## Architecture

```
┌─────────────────────────┐         ┌──────────────────────────────┐
│  Next.js / React UI     │  POST   │  FastAPI BFF                 │
│                         │ ──────► │                              │
│  • PromptForm           │         │  • Input validation          │
│  • ResultsPanel         │ ◄────── │  • Clarification gate        │
│  • RTK Query store      │  JSON   │  • Paginated mock insights   │
└─────────────────────────┘         └──────────────────────────────┘
```

---

## Backend — FastAPI (`backend/main.py`)

### Run

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Endpoint

```
POST /api/prompt?page=1
Content-Type: application/json

{
  "prompt": "...",
  "targetLanguage": "en",
  "contextId": null        // optional UUID
}
```

### Response shapes

**SUCCESS** (paginated when >10 results):
```json
{
  "status": "SUCCESS",
  "data": [ { "id": "...", "title": "...", "content": "...", "category": "...", "confidence": 0.84, "language": "en" } ],
  "pagination": { "page": 1, "pageSize": 10, "total": 15, "totalPages": 2, "hasNext": true, "hasPrev": false },
  "contextId": "uuid"
}
```

**NEEDS_CLARIFICATION** (prompt too vague / short):
```json
{ "status": "NEEDS_CLARIFICATION", "message": "..." }
```

**Error (4xx)**:
```json
{ "error": "INVALID_LANGUAGE", "message": "Target language is not supported" }
```

### Clarification logic

Triggered **before** any downstream call when:
- Prompt is < 5 characters, OR
- Prompt contains vague terms (`stuff`, `things`, `idk`, etc.), OR
- Prompt has fewer than 2 meaningful words

### Supported languages

`en es fr de it pt ja zh ko ar`

---

## Frontend — React (`frontend/App.jsx`)

This is a self-contained React component (single-file artifact). For a real Next.js project, split into:

```
src/
  app/
    page.tsx              ← PromptForm page
  components/
    PromptForm.tsx
    ResultsPanel.tsx
    InsightRow.tsx        ← memoized
  store/
    storeContext.tsx      ← useReducer global store (RTK Query pattern)
    useSubmitPrompt.ts    ← mutation hook
    useForm.ts            ← form + validation hook
    useDebounce.ts
  lib/
    api.ts                ← mockApiCall / real fetch
    validation.ts         ← validateForm schema
```

### Key patterns

| Concern | Implementation |
|---|---|
| Global state | `useReducer` + React Context (mirrors RTK Query cache) |
| API mutation | `useSubmitPrompt` hook — dispatches `QUERY_START/SUCCESS/ERROR` |
| Form validation | Schema fn + Zod-style rules; errors shown only after blur/touch |
| Submit guard | Button disabled while `!valid \|\| isLoading` |
| Search | Debounced (280 ms) client-side filter on title/content/category |
| Sorting | Memoized: A→Z, Z→A, or default arrival order |
| Pagination | **Backend-driven** — each page request goes to the API (correct for large datasets) |
| Re-render prevention | `React.memo` on `InsightRow` with custom comparator |
| Memoization | `useMemo` for filtered list, sorted list, form errors, highlight HTML |
| Loading / Error / Clarification | Three distinct UI states with appropriate banners |

### Pagination decision (FE vs BE)

Pagination is **backend-driven**. Justification:
- Results dataset can grow large; sending all to the client wastes bandwidth.
- The mock returns 15 items across 2 pages — a real LLM could return hundreds.
- Client-side search/sort operates on the **current page** (fast, no round-trip for filtering within a page).
- Navigating pages triggers a new API call with `?page=N`, consistent with REST conventions.

---

## Performance checklist

- [x] Debounced search (280 ms — below 300 ms perceptible threshold)
- [x] `React.memo` on `InsightRow` with stable comparator
- [x] `useMemo` for filtered/sorted arrays (recomputes only on dep change)
- [x] `useCallback` on form handlers to avoid child re-renders
- [x] Components kept small and single-responsibility
- [x] API logic fully isolated from UI (`mockApiCall`, separate hooks)
- [x] State management isolated in Context + reducer (no prop drilling)