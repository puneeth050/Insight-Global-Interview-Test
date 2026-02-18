import { useState, useCallback, useMemo } from 'react'
import { validatePromptForm } from '../lib/validation'

const INITIAL_VALUES = {
  prompt: '',
  targetLanguage: 'en',
}

/**
 * Manages form state, validation, and touched tracking.
 *
 * Validation errors are only shown for fields the user has interacted with
 * (touched), except when the form is explicitly submitted — then all errors
 * become visible so nothing is silently invalid.
 */
export function usePromptForm() {
  const [values, setValues]   = useState(INITIAL_VALUES)
  const [touched, setTouched] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Run validation on every render (values change) — cheap with Zod
  const { success, errors: allErrors } = useMemo(
    () => validatePromptForm(values),
    [values]
  )

  // Only expose errors for touched fields (or all fields after submit attempt)
  const visibleErrors = useMemo(() => {
    if (submitAttempted) return allErrors
    return Object.fromEntries(
      Object.entries(allErrors).filter(([field]) => touched[field])
    )
  }, [allErrors, touched, submitAttempted])

  const handleChange = useCallback((field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }))
  }, [])

  const handleBlur = useCallback((field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }, [])

  const markSubmitAttempted = useCallback(() => {
    setSubmitAttempted(true)
    // Mark all fields touched so all errors show
    setTouched({ prompt: true, targetLanguage: true })
  }, [])

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES)
    setTouched({})
    setSubmitAttempted(false)
  }, [])

  return {
    values,
    errors: visibleErrors,
    isValid: success,
    handleChange,
    handleBlur,
    markSubmitAttempted,
    reset,
  }
}