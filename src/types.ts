// Types from api-contract.md section 2. IDs are strings; updatedAt never appears.

export type Role = 'customer' | 'owner' | 'admin'
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
export type PaymentMethod = 'cash' | 'card'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  phone?: string
  createdAt: string
}

export interface Restaurant {
  id: string
  ownerId: string
  name: string
  cuisine: string
  description?: string
  address: string
  phone?: string
  logo?: string
  coverImage?: string
  isOpen: boolean
  createdAt: string
}

export interface Address {
  id: string
  userId: string
  label?: string
  city: string
  street: string
  details?: string
  createdAt: string
}

export interface Category {
  id: string
  restaurantId: string
  name: string
}

export interface Product {
  id: string
  restaurantId: string
  categoryId: string
  name: string
  description?: string
  price: number
  image?: string
  isAvailable: boolean
  createdAt: string
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  quantity: number
  priceAtOrder: number
}

export interface Order {
  id: string
  userId: string
  restaurantId: string
  restaurantName: string
  addressId: string
  customerName?: string
  customerPhone?: string
  deliveryAddress?: {
    label?: string
    city: string
    street: string
    details?: string
  }
  items: OrderItem[]
  total: number
  status: OrderStatus
  paymentMethod: PaymentMethod
  notes?: string
  createdAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ApiError {
  error?: {
    code?: string
    message?: string
    details?: Record<string, unknown>
  }
}

export interface PaginatedParams {
  page?: number
  limit?: number
  search?: string
}

export type RestaurantInput = Pick<Restaurant, 'name' | 'address'> &
  Partial<Pick<Restaurant, 'description' | 'cuisine' | 'phone' | 'logo' | 'coverImage'>>

export type ProductInput = Pick<Product, 'name' | 'categoryId' | 'price' | 'isAvailable'> &
  Partial<Pick<Product, 'description' | 'image'>>

export type OrderInput = {
  items: { productId: string; quantity: number }[]
  addressId: string
  notes?: string
  paymentMethod: PaymentMethod
}

export type AddressInput = {
  label?: string
  city: string
  street: string
  details?: string
}
