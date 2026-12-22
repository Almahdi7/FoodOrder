import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ownerRestaurantService,
  type RestaurantInput,
} from '@/api/ownerRestaurantService'
import { ownerCategoryService } from '@/api/ownerCategoryService'
import { ownerProductService, type ProductInput } from '@/api/ownerProductService'
import { ownerOrderService, type OwnerOrderQuery } from '@/api/ownerOrderService'
import { getCategories, getProducts, type ProductFilters } from '@/features/restaurants/restaurantService'
import type { OrderStatus } from '@/types'

export const ownerKeys = {
  restaurant: ['owner', 'restaurant'] as const,
  categories: (restaurantId: string) => ['owner', 'categories', restaurantId] as const,
  products: (restaurantId: string, filters: ProductFilters) =>
    ['owner', 'products', restaurantId, filters] as const,
  orders: (query: OwnerOrderQuery) => ['owner', 'orders', query] as const,
  order: (id: string) => ['owner', 'order', id] as const,
}

export function useOwnerRestaurant() {
  return useQuery({
    queryKey: ownerKeys.restaurant,
    queryFn: ownerRestaurantService.getMineOrNull,
    retry: false,
  })
}

export function useOwnerCategories(restaurantId: string) {
  return useQuery({
    queryKey: ownerKeys.categories(restaurantId),
    queryFn: () => getCategories(restaurantId),
    enabled: Boolean(restaurantId),
  })
}

export function useOwnerProducts(
  restaurantId: string,
  filters: ProductFilters = {},
) {
  return useQuery({
    queryKey: ownerKeys.products(restaurantId, filters),
    queryFn: () => getProducts(restaurantId, filters),
    enabled: Boolean(restaurantId),
    placeholderData: keepPreviousData,
  })
}

export function useOwnerOrders(query: OwnerOrderQuery = {}) {
  return useQuery({
    queryKey: ownerKeys.orders(query),
    queryFn: () => ownerOrderService.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useOwnerOrder(id: string) {
  return useQuery({
    queryKey: ownerKeys.order(id),
    queryFn: () => ownerOrderService.detail(id),
    enabled: Boolean(id),
  })
}

export function useSaveRestaurant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: RestaurantInput }) =>
      id ? ownerRestaurantService.update(id, values) : ownerRestaurantService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ownerKeys.restaurant }),
  })
}

export function useSetRestaurantOpen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isOpen }: { id: string; isOpen: boolean }) =>
      ownerRestaurantService.setOpen(id, isOpen),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ownerKeys.restaurant }),
  })
}

export function useSaveCategory(restaurantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id?: string; name: string }) =>
      id ? ownerCategoryService.rename(id, name) : ownerCategoryService.create({ name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ownerKeys.categories(restaurantId) }),
  })
}

export function useDeleteCategory(restaurantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ownerCategoryService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ownerKeys.categories(restaurantId) }),
  })
}

export function useSaveProduct(restaurantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: ProductInput }) =>
      id ? ownerProductService.update(id, values) : ownerProductService.create(values),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['owner', 'products', restaurantId] }),
  })
}

export function useSetProductAvailable(restaurantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      ownerProductService.setAvailable(id, isAvailable),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['owner', 'products', restaurantId] }),
  })
}

export function useDeleteProduct(restaurantId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ownerProductService.remove(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['owner', 'products', restaurantId] }),
  })
}

export function useSetOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ownerOrderService.setStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner', 'orders'] })
      queryClient.invalidateQueries({ queryKey: ['owner', 'order'] })
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['owner', 'orders'] })
      queryClient.invalidateQueries({ queryKey: ['owner', 'order'] })
    },
  })
}
