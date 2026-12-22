import { http } from './http'
import type { Order, OrderStatus, Paginated } from '@/types'

export interface CreateOrderPayload {
  restaurantId: string
  addressId: string
  paymentMethod: 'cash'
  notes?: string
  items: { productId: string; quantity: number }[]
}

export interface OrderQuery {
  page?: number
  limit?: number
  status?: OrderStatus
}

export const orderService = {
  create: (payload: CreateOrderPayload) =>
    http.post<Order>('/orders', payload).then((r) => r.data),
  list: (query: OrderQuery = {}) =>
    http
      .get<Paginated<Order>>('/orders', {
        params: { page: query.page, limit: query.limit, status: query.status },
      })
      .then((r) => r.data),
  getById: (id: string) => http.get<Order>(`/orders/${id}`).then((r) => r.data),
  cancel: (id: string) => http.patch<Order>(`/orders/${id}/cancel`).then((r) => r.data),
}
