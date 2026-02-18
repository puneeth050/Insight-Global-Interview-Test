import { configureStore } from '@reduxjs/toolkit'
import { promptApi } from './promptApi'
import promptReducer from './promptSlice'

export const store = configureStore({
  reducer: {
    // RTK Query cache + request lifecycle
    [promptApi.reducerPath]: promptApi.reducer,
    // Manual slice for storing request/response history + UI state
    prompt: promptReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(promptApi.middleware),
})