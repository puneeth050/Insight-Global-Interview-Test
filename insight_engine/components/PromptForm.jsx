import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useSubmitPromptMutation } from '../store/promptApi'
import { setLastRequest, setLastResponse, setCurrentPage } from '../store/promptSlice'
import { usePromptForm } from '../hooks/usePromptForm'
import { SUPPORTED_LANGUAGES } from '../lib/validation'
import Spinner from './Spinner'

export default function PromptForm() {
  const dispatch = useDispatch()
  const [submitPrompt, { isLoading }] = useSubmitPromptMutation({
    fixedCacheKey: 'shared-prompt-submit',
  })

  const { values, errors, isValid, handleChange, handleBlur, markSubmitAttempted, reset } =
    usePromptForm()

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault()
      markSubmitAttempted()
      if (!isValid) return

      const payload = {
        prompt: values.prompt.trim(),
        targetLanguage: values.targetLanguage,
      }

      dispatch(setLastRequest(payload))
      dispatch(setCurrentPage(1))

      const result = await submitPrompt({ payload, page: 1 })
      if (result.data) dispatch(setLastResponse(result.data))
    },
    [values, isValid, markSubmitAttempted, dispatch, submitPrompt]
  )

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="form-label" htmlFor="prompt">Prompt</label>
        <textarea
          id="prompt"
          className={`form-textarea${errors.prompt ? ' form-input-error' : ''}`}
          placeholder="Describe what you'd like to analyse in detail…"
          value={values.prompt}
          onChange={handleChange('prompt')}
          onBlur={handleBlur('prompt')}
          rows={5}
        />
        {errors.prompt
          ? <p className="form-error" role="alert">{errors.prompt}</p>
          : <p className="form-hint">Tip — vague prompts (e.g. "stuff", very short text) trigger a clarification request.</p>
        }
      </div>

      <div className="form-row">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="targetLanguage">Target Language</label>
          <div className="form-select-wrap">
            <select
              id="targetLanguage"
              className={`form-select${errors.targetLanguage ? ' form-input-error' : ''}`}
              value={values.targetLanguage}
              onChange={handleChange('targetLanguage')}
              onBlur={handleBlur('targetLanguage')}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label} ({l.code})</option>
              ))}
            </select>
            <span className="form-select-arrow">▾</span>
          </div>
          {errors.targetLanguage && (
            <p className="form-error" role="alert">{errors.targetLanguage}</p>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={reset} disabled={isLoading}>
            Reset
          </button>
          <button type="submit" className="btn btn-primary" disabled={!isValid || isLoading}>
            {isLoading ? <><Spinner size={13} /> Analysing…</> : 'Submit →'}
          </button>
        </div>
      </div>
    </form>
  )
}
