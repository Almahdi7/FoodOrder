export interface CartLine {
  productId: string
  name: string
  price: number
  image?: string
  quantity: number
}

export interface CartState {
  restaurantId: string
  restaurantName: string
  lines: CartLine[]
}

export interface AddToCartInput {
  restaurantId: string
  restaurantName: string
  product: {
    productId: string
    name: string
    price: number
    image?: string
  }
  quantity: number
}

export const EMPTY_CART: CartState = {
  restaurantId: '',
  restaurantName: '',
  lines: [],
}
