import { Link } from 'react-router'
import Loader from '@/components/ui/Loader'
import { orderStatusBadge } from '@/utils/orderStatus'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { useOwnerCategories, useOwnerOrders, useOwnerProducts, useOwnerRestaurant, useSetRestaurantOpen } from '../hooks/useOwner'

export default function OwnerDashboard() {
  const restaurantQuery = useOwnerRestaurant()
  const restaurant = restaurantQuery.data
  const pendingQuery = useOwnerOrders({ status: 'pending', limit: 1 })
  const newestQuery = useOwnerOrders({ limit: 5 })
  const categoriesQuery = useOwnerCategories(restaurant?.id ?? '')
  const productsQuery = useOwnerProducts(restaurant?.id ?? '', { limit: 1 })
  const setOpen = useSetRestaurantOpen()

  if (restaurantQuery.isLoading || !restaurant) return <Loader label="Loading dashboard..." />
  if (restaurantQuery.isError) return <p className="text-danger">{getErrorMessage(restaurantQuery.error)}</p>

  const cards = [
    { label: 'Pending orders', value: pendingQuery.data?.meta.total ?? '—' },
    { label: 'Products', value: productsQuery.data?.meta.total ?? '—' },
    { label: 'Categories', value: categoriesQuery.data?.length ?? '—' },
  ]

  return (
    <div>
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="page-title">{restaurant.name}</h1>
          <p className="text-sm text-ink-soft">{restaurant.cuisine ?? 'Restaurant'} · {restaurant.isOpen ? 'Open' : 'Closed'}</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={restaurant.isOpen}
            disabled={setOpen.isPending}
            onChange={(e) => setOpen.mutate({ id: restaurant.id, isOpen: e.target.checked })}
          />
          Open for orders
        </label>
      </div>
      {setOpen.isError && <p className="mt-3 text-sm text-danger">{getErrorMessage(setOpen.error)}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-sm text-ink-soft">{card.label}</p>
            <p className="mt-1 text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Newest orders</h2>
          <Link to="/owner/orders" className="btn btn-outline btn-sm">View all</Link>
        </div>
        {newestQuery.isLoading && <Loader label="Loading orders..." />}
        {newestQuery.isError && <p className="text-sm text-danger">{getErrorMessage(newestQuery.error)}</p>}
        {newestQuery.data && newestQuery.data.data.length === 0 && <p className="mt-3 text-sm text-ink-soft">No orders yet.</p>}
        {newestQuery.data && newestQuery.data.data.length > 0 && (
          <ul className="mt-4 divide-y divide-line">
            {newestQuery.data.data.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{order.customerName ?? 'Customer'}</p>
                  <p className="text-xs text-ink-soft">#{order.id.slice(-6)} · {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  {orderStatusBadge(order.status)}
                  <span className="text-sm font-semibold">${order.total.toFixed(2)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
