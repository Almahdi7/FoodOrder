import { http } from './http'
import type { Category } from '@/types'

export type CategoryInput = Pick<Category, 'name'>

export const ownerCategoryService = {
  create: (payload: CategoryInput) =>
    http.post<Category>('/categories', payload).then((r) => r.data),
  rename: (id: string, name: string) =>
    http.patch<Category>(`/categories/${id}`, { name }).then((r) => r.data),
  remove: (id: string) => http.delete(`/categories/${id}`).then(() => undefined),
}
