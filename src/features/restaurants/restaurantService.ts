import { http } from '@/api/http'
import type { Category, Paginated, Product, Restaurant } from '@/types'

export interface RestaurantFilters {
  search?: string
  cuisine?: string
  page?: number
  limit?: number
}

export interface ProductFilters {
  categoryId?: string
  search?: string
  page?: number
  limit?: number
}

export async function getRestaurants(
  filters: RestaurantFilters = {},
): Promise<Paginated<Restaurant>> {
  const { data } = await http.get<Paginated<Restaurant>>('/restaurants', {
    params: {
      page: filters.page,
      limit: filters.limit,
      search: filters.search || undefined,
      cuisine: filters.cuisine || undefined,
    },
  })
  return data
}

export async function getRestaurant(id: string): Promise<Restaurant> {
  const { data } = await http.get<Restaurant>(`/restaurants/${id}`)
  return data
}

export async function getCategories(restaurantId: string): Promise<Category[]> {
  const { data } = await http.get<Category[]>(
    `/restaurants/${restaurantId}/categories`,
  )
  return data
}

export async function getProducts(
  restaurantId: string,
  filters: ProductFilters = {},
): Promise<Paginated<Product>> {
  const { data } = await http.get<Paginated<Product>>(
    `/restaurants/${restaurantId}/products`,
    {
      params: {
        page: filters.page,
        limit: filters.limit,
        search: filters.search || undefined,
        categoryId: filters.categoryId || undefined,
      },
    },
  )
  return data
}

export async function getProduct(id: string): Promise<Product> {
  const { data } = await http.get<Product>(`/products/${id}`)
  return data
}
