import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { getErrorDetails } from '@/utils/apiError'

export function applyServerFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  const details = getErrorDetails(error)
  if (!details) return false
  let applied = false
  for (const [field, message] of Object.entries(details)) {
    if (typeof message === 'string') {
      setError(field as Path<T>, { message })
      applied = true
    }
  }
  return applied
}
