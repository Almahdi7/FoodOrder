import { http } from '@/api/http'
import type { Paginated, Restaurant } from '@/types'

export async function getTopRestaurants(limit = 6): Promise<Restaurant[]> {
  const { data } = await http.get<Paginated<Restaurant>>('/restaurants', {
    params: { limit },
  })
  return data.data
}
