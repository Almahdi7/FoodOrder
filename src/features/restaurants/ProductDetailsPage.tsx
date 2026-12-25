import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Button from '@/components/ui/Button'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import RemoteImage from '@/components/ui/RemoteImage'
import QuantityStepper from '@/components/ui/QuantityStepper'
import { useToast } from '@/components/ui/useToast'
import { useCart } from '@/features/cart/useCart'
import { useProduct, useRestaurant } from './useMenu'

export default function ProductDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useCart()
  const toast = useToast()

  const productQuery = useProduct(id)
  const product = productQuery.data
  const restaurantQuery = useRestaurant(product?.restaurantId ?? '')
  const restaurant = restaurantQuery.data

  if (productQuery.isLoading) return <Loader label="Loading product..." />

  if (productQuery.isError || !product) {
    return (
      <div className="container-page py-10">
        <ErrorMessage
          message="Could not load this product."
          onRetry={() => productQuery.refetch()}
        />
        <Link to="/restaurants" className="btn btn-outline btn-sm mt-4">
          Back to restaurants
        </Link>
      </div>
    )
  }

  const lineTotal = product.price * quantity

  return (
    <div className="container-page py-8">
      <Link
        to={`/restaurants/${product.restaurantId}`}
        className="btn btn-ghost btn-sm mb-4"
      >
        ← Back to menu
      </Link>

      <div className="card grid overflow-hidden md:grid-cols-2">
        <RemoteImage src={product.image} alt={product.name} aspect="4/3" className="h-64 w-full md:h-full" />

        <div className="p-6">
          {restaurant && (
            <Link
              to={`/restaurants/${restaurant.id}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              {restaurant.name}
            </Link>
          )}
          <h1 className="page-title mt-1">{product.name}</h1>
          {product.description && <p className="mt-3 text-ink-soft">{product.description}</p>}

          <p className="mt-5 text-2xl font-bold text-primary">
            ${product.price.toFixed(2)}
          </p>

          {!product.isAvailable && (
            <span className="badge mt-3 bg-danger-soft text-danger">Unavailable</span>
          )}
          {product.isAvailable && restaurant && !restaurant.isOpen && (
            <span className="badge mt-3 bg-danger-soft text-danger">
              Restaurant is closed
            </span>
          )}

          <QuantityStepper value={quantity} onChange={setQuantity} max={20} label="Quantity" className="mt-6" />

          <Button
            className="mt-5"
            size="lg"
            disabled={!product.isAvailable || added}
            onClick={() => {
              addToCart({
                restaurantId: product.restaurantId,
                restaurantName: restaurant?.name ?? '',
                product: {
                  productId: product.id,
                  name: product.name,
                  price: product.price,
                  image: product.image,
                },
                quantity,
              })
              setAdded(true)
              toast.success('Added to cart')
            }}
          >
            {added ? 'Added to cart' : `Add to cart · $${lineTotal.toFixed(2)}`}
          </Button>
        </div>
      </div>
    </div>
  )
}
