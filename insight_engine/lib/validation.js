import { z } from 'zod'

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ja', label: 'Japanese' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ko', label: 'Korean' },
  { code: 'ar', label: 'Arabic' },
]

const SUPPORTED_CODES = SUPPORTED_LANGUAGES.map((l) => l.code)

export const promptSchema = z.object({
  prompt: z
    .string()
    .min(1, 'Prompt is required.')
    .min(3, 'Prompt must be at least 3 characters.')
    .max(2000, 'Prompt cannot exceed 2000 characters.')
    .refine((v) => v.trim().length > 0, 'Prompt cannot be blank.'),
  targetLanguage: z
    .string()
    .min(1, 'Target language is required.')
    .refine((v) => SUPPORTED_CODES.includes(v), 'Unsupported language selected.'),
})

/**
 * Validate form values synchronously.
 * Returns { success, data, errors } where errors is a flat field→message map.
 */
export function validatePromptForm(values) {
  const result = promptSchema.safeParse(values)
  if (result.success) {
    return { success: true, data: result.data, errors: {} }
  }
  const errors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0]
    if (field && !errors[field]) {
      errors[field] = issue.message
    }
  }
  return { success: false, errors }
}