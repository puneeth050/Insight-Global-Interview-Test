import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const BASE_URL = import.meta.env.VITE_API_URL || ''

export const promptApi = createApi({
  reducerPath: 'promptApi',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    // Attach JSON content-type to every request
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json')
      return headers
    },
  }),
  endpoints: (builder) => ({
    /**
     * submitPrompt mutation
     * arg: { payload: { prompt, targetLanguage, contextId? }, page: number }
     */
    submitPrompt: builder.mutation({
      query: ({ payload, page = 1 }) => ({
        url: `/api/prompt?page=${page}`,
        method: 'POST',
        body: payload,
      }),
      // RTK Query normally throws on non-2xx. Our backend returns 200 even for
      // NEEDS_CLARIFICATION, so standard flow works here. 4xx errors surface via
      // the `error` property on the mutation result.
      transformErrorResponse: (response) => {
        // Normalize backend error shape
        const data = response.data
        return {
          status: response.status,
          error: data?.error ?? 'REQUEST_FAILED',
          message: data?.message ?? 'Something went wrong. Please try again.',
        }
      },
    }),
  }),
})

export const { useSubmitPromptMutation } = promptApi