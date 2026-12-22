import axios, { type AxiosError } from 'axios'
import type { ApiError } from '@/types'

export function isApiError(error: unknown): error is AxiosError<ApiError> {
  return axios.isAxiosError<ApiError>(error)
}

export function isApiStatus(error: unknown, status: number): boolean {
  return isApiError(error) && error.response?.status === status
}

export function getErrorDetails(error: unknown): Record<string, unknown> | undefined {
  return isApiError(error) ? error.response?.data?.error?.details : undefined
}

export function getApiErrorMessage(error: unknown): string | undefined {
  if (!isApiError(error)) return undefined
  return error.response?.data?.error?.message ?? error.message
}
