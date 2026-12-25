import { useState } from 'react'
import { Link } from 'react-router'
import { SkeletonText } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { ShoppingBag } from 'lucide-react'
import ErrorMessage from '@/components/ui/ErrorMessage'
import Button from '@/components/ui/Button'
import { orderStatusBadge } from '@/utils/orderStatus'
import { ORDER_STATUS_LABELS } from '@/utils/orderTransitions'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { useOrders } from './useOrders'
import type { OrderStatus } from '@/types'

const tabs: Array<'all' | OrderStatus> = ['all', 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function OrdersPage() {
  const [status, setStatus] = useState<'all' | OrderStatus>('all')
  const [page, setPage] = useState(1)
  const ordersQuery = useOrders(page, status)
  const orders = ordersQuery.data?.data ?? []
  const meta = ordersQuery.data?.meta

  return (
    <div className="container-page py-8">
      <h1 className="page-title">My orders</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Button key={tab} size="sm" variant={status === tab ? 'primary' : 'outline'} onClick={() => { setStatus(tab); setPage(1) }}>
            {tab === 'all' ? 'All' : ORDER_STATUS_LABELS[tab]}
          </Button>
        ))}
      </div>

      {ordersQuery.isLoading && (
        <div className="mt-6 grid gap-4" aria-label="Loading orders">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="card p-5"><SkeletonText lines={2} /></div>
          ))}
        </div>
      )}
      {ordersQuery.isError && <ErrorMessage message={getErrorMessage(ordersQuery.error)} onRetry={() => ordersQuery.refetch()} />}
      {!ordersQuery.isLoading && !ordersQuery.isError && orders.length === 0 && (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="No orders yet"
          text="When you place an order it will show up here."
          action={<Link to="/restaurants" className="btn btn-primary">Browse restaurants</Link>}
        />
      )}

      <div className="mt-6 grid gap-4">
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="card block p-5 transition hover:border-primary">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-sm text-ink-soft">#{order.id.slice(-6)}</p>
                <h2 className="section-title">{order.restaurantName}</h2>
              </div>
              {orderStatusBadge(order.status)}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
              <span>{dateFormat.format(new Date(order.createdAt))}</span>
              <span>{order.items.length} item{order.items.length === 1 ? '' : 's'}</span>
              <span className="font-semibold text-ink">${order.total.toFixed(2)}</span>
            </div>
          </Link>
        ))}
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
          <span className="text-sm text-ink-soft">Page {meta.page} of {meta.totalPages}</span>
          <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      )}
    </div>
  )
}
