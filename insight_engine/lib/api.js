const BASE_URL = import.meta.env.VITE_API_URL || ''

/**
 * Core fetch wrapper.
 * Throws a structured { error, message, status } on non-2xx responses.
 */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  // Try to parse JSON regardless of status (backend always returns JSON)
  let body
  try {
    body = await res.json()
  } catch {
    body = null
  }

  if (!res.ok) {
    // Backend returns { error, message } on 4xx/5xx
    throw {
      status: res.status,
      error: body?.error ?? 'REQUEST_FAILED',
      message: body?.message ?? `HTTP ${res.status} — something went wrong.`,
    }
  }

  return body
}

/**
 * POST /api/prompt
 * @param {{ prompt: string, targetLanguage: string, contextId?: string }} payload
 * @param {number} page
 * @returns Promise<SuccessResponse | ClarificationResponse>
 */
export async function submitPrompt(payload, page = 1) {
  return apiFetch(`/api/prompt?page=${page}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}