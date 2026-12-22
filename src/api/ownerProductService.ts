import { http } from './http'
import type { Product } from '@/types'

export type ProductInput = Pick<Product, 'name' | 'price' | 'categoryId'> &
  Partial<Pick<Product, 'description' | 'image' | 'isAvailable'>>

export const ownerProductService = {
  create: (payload: ProductInput) =>
    http.post<Product>('/products', payload).then((r) => r.data),
  update: (id: string, payload: Partial<ProductInput>) =>
    http.patch<Product>(`/products/${id}`, payload).then((r) => r.data),
  setAvailable: (id: string, isAvailable: boolean) =>
    http.patch<Product>(`/products/${id}`, { isAvailable }).then((r) => r.data),
  remove: (id: string) => http.delete(`/products/${id}`).then(() => undefined),
}
