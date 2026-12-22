import { http } from './http'
import type { Order, OrderStatus, Paginated } from '@/types'

export interface OwnerOrderQuery {
  page?: number
  limit?: number
  status?: OrderStatus
}

export const ownerOrderService = {
  list: (query: OwnerOrderQuery = {}) =>
    http
      .get<Paginated<Order>>('/owner/orders', {
        params: { page: query.page, limit: query.limit, status: query.status },
      })
      .then((r) => r.data),
  detail: (id: string) => http.get<Order>(`/owner/orders/${id}`).then((r) => r.data),
  setStatus: (id: string, status: OrderStatus) =>
    http.patch<Order>(`/owner/orders/${id}/status`, { status }).then((r) => r.data),
}
