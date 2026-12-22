import { getApiErrorMessage } from './apiError'

export function getErrorMessage(error: unknown): string {
  return getApiErrorMessage(error) ?? 'Something went wrong. Please try again.'
}
