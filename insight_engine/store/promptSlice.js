import { createSlice } from '@reduxjs/toolkit'

/**
 * Stores the last submitted request and the last received response.
 * Also tracks the current page for pagination navigation.
 *
 * Keeping this separate from RTK Query's cache lets us:
 *   - Re-paginate without re-submitting the form
 *   - Persist the original request payload for page navigation
 *   - Provide a clean "last response" selector to any component
 */
const initialState = {
  // The most recently submitted form values
  lastRequest: null,

  // The most recently successful or clarification response
  lastResponse: null,

  // Current pagination page (tracked globally so ResultsPanel and
  // pagination controls can both read/write it)
  currentPage: 1,
}

const promptSlice = createSlice({
  name: 'prompt',
  initialState,
  reducers: {
    setLastRequest(state, action) {
      state.lastRequest = action.payload
    },
    setLastResponse(state, action) {
      state.lastResponse = action.payload
    },
    setCurrentPage(state, action) {
      state.currentPage = action.payload
    },
    clearResults(state) {
      state.lastResponse = null
      state.lastRequest = null
      state.currentPage = 1
    },
  },
})

export const { setLastRequest, setLastResponse, setCurrentPage, clearResults } =
  promptSlice.actions

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectLastRequest  = (state) => state.prompt.lastRequest
export const selectLastResponse = (state) => state.prompt.lastResponse
export const selectCurrentPage  = (state) => state.prompt.currentPage

export default promptSlice.reducer