import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { SkeletonText } from '@/components/ui/Skeleton'
import ErrorMessage from '@/components/ui/ErrorMessage'
import Button from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/useToast'
import { orderStatusBadge, orderStatusMeta } from '@/utils/orderStatus'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { isApiStatus } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { useCancelOrder, useOrder } from './useOrders'
import type { OrderStatus } from '@/types'

const progress: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered']
const paymentLabels: Record<string, string> = { cash: 'Cash on delivery', card: 'Card' }
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function OrderDetailPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const justPlaced = Boolean((location.state as { justPlaced?: boolean } | null)?.justPlaced)
  const orderQuery = useOrder(id)
  const cancelOrder = useCancelOrder()
  const toast = useToast()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [actionError, setActionError] = useState('')
  const order = orderQuery.data

  if (orderQuery.isLoading) {
    return (
      <div className="container-page py-8" aria-label="Loading order">
        <div className="card p-6"><SkeletonText lines={4} /></div>
      </div>
    )
  }
  if (orderQuery.isError) {
    if (isApiStatus(orderQuery.error, 404)) {
      return (
        <div className="container-page py-8">
          <div className="card mx-auto max-w-md p-8 text-center">
            <h1 className="section-title">Order not found</h1>
            <p className="mt-2 text-sm text-ink-soft">This order does not exist or does not belong to you.</p>
            <Link to="/orders" className="btn btn-primary mt-5">Back to orders</Link>
          </div>
        </div>
      )
    }
    return <div className="container-page py-8"><ErrorMessage message={getErrorMessage(orderQuery.error)} onRetry={() => orderQuery.refetch()} /></div>
  }
  if (!order) return null

  const statusIndex = progress.indexOf(order.status)
  const isCancelled = order.status === 'cancelled'

  const cancel = async () => {
    setActionError('')
    try {
      await cancelOrder.mutateAsync(order.id)
      setConfirmCancel(false)
      toast.success('Order cancelled')
      await orderQuery.refetch()
    } catch (error) {
      setActionError(getErrorMessage(error))
      await orderQuery.refetch()
    }
  }

  return (
    <div className="container-page py-8">
      {justPlaced && (
        <p role="status" className="mb-4 rounded-lg bg-success-soft px-4 py-3 text-sm text-success">Order placed successfully. The restaurant will confirm it soon.</p>
      )}
      {actionError && <p role="alert" className="mb-4 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">{actionError}</p>}

      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-sm text-ink-soft">#{order.id.slice(-6)}</p>
            <h1 className="page-title">{order.restaurantName}</h1>
            <p className="text-sm text-ink-soft">Placed {dateFormat.format(new Date(order.createdAt))}</p>
          </div>
          {orderStatusBadge(order.status)}
        </div>

        {isCancelled ? (
          <p className="mt-6 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">This order was cancelled.</p>
        ) : (
          <ol className="mt-6 flex flex-wrap gap-2">
            {progress.map((step, index) => {
              const done = index <= statusIndex
              const current = index === statusIndex
              return (
                <li key={step} className={cn('badge', done ? 'bg-primary-soft text-primary-dark' : 'bg-muted text-ink-soft', current && 'ring-1 ring-primary')}>
                  {orderStatusMeta[step].label}
                </li>
              )
            })}
          </ol>
        )}

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-ink-soft">Customer</dt>
            <dd>{order.customerName ?? 'Not available'}</dd>
          </div>
          <div>
            <dt className="text-ink-soft">Phone</dt>
            <dd>{order.customerPhone ? <a className="text-primary underline" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a> : 'Not available'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-ink-soft">Delivery address</dt>
            <dd>
              {order.deliveryAddress ? (
                <>
                  {order.deliveryAddress.label && <div>{order.deliveryAddress.label}</div>}
                  <div>{order.deliveryAddress.street}</div>
                  <div>{order.deliveryAddress.city}</div>
                  {order.deliveryAddress.details && <div>{order.deliveryAddress.details}</div>}
                </>
              ) : 'Not available'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">Payment</dt>
            <dd>{paymentLabels[order.paymentMethod] ?? order.paymentMethod}</dd>
          </div>
          {order.notes && (
            <div>
              <dt className="text-ink-soft">Notes</dt>
              <dd>{order.notes}</dd>
            </div>
          )}
        </dl>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-ink-soft">
              <th className="p-2 text-start">Item</th>
              <th className="p-2 text-start">Qty</th>
              <th className="p-2 text-start">Price</th>
              <th className="p-2 text-start">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-line last:border-0">
                <td className="p-2">{item.productName}</td>
                <td className="p-2">{item.quantity}</td>
                <td className="p-2">${item.priceAtOrder.toFixed(2)}</td>
                <td className="p-2">${(item.priceAtOrder * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-end font-bold">Total ${order.total.toFixed(2)}</p>

        {order.status === 'pending' && (
          <Button variant="danger" className="mt-4" onClick={() => setConfirmCancel(true)}>Cancel order</Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel order"
        message="Cancel this order? This cannot be undone."
        confirmLabel="Cancel order"
        pending={cancelOrder.isPending}
        onConfirm={cancel}
        onClose={() => setConfirmCancel(false)}
      />
    </div>
  )
}
