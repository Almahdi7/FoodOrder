import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { orderService, type CreateOrderPayload } from '@/api/orderService'
import type { OrderStatus } from '@/types'

export const orderKeys = {
  all: ['orders'] as const,
  list: (page: number, status: OrderStatus | 'all') => ['orders', 'list', page, status] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
}

export function useOrders(page: number, status: OrderStatus | 'all' = 'all') {
  return useQuery({
    queryKey: orderKeys.list(page, status),
    queryFn: () => orderService.list({ page, limit: 10, status: status === 'all' ? undefined : status }),
    placeholderData: (previous) => previous,
  })
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => orderService.getById(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status && status !== 'delivered' && status !== 'cancelled' ? 15000 : false
    },
  })
}

export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => orderService.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => orderService.cancel(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  })
}
