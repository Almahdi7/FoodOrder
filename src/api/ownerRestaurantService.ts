import { http } from './http'
import { isApiStatus } from '@/utils/apiError'
import type { Restaurant } from '@/types'

export type RestaurantInput = Pick<Restaurant, 'name' | 'address'> &
  Partial<Pick<Restaurant, 'description' | 'cuisine' | 'phone' | 'logo'>>

export const ownerRestaurantService = {
  getMine: () => http.get<Restaurant>('/owner/restaurant').then((r) => r.data),
  getMineOrNull: async () => {
    try {
      return await ownerRestaurantService.getMine()
    } catch (error) {
      if (isApiStatus(error, 404)) return null
      throw error
    }
  },
  create: (payload: RestaurantInput) =>
    http.post<Restaurant>('/restaurants', payload).then((r) => r.data),
  update: (id: string, payload: Partial<RestaurantInput>) =>
    http.patch<Restaurant>(`/restaurants/${id}`, payload).then((r) => r.data),
  setOpen: (id: string, isOpen: boolean) =>
    http.patch<Restaurant>(`/restaurants/${id}`, { isOpen }).then((r) => r.data),
}
