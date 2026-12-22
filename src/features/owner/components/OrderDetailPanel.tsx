import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import Button from '@/components/ui/Button'
import { orderStatusBadge } from '@/utils/orderStatus'
import { getErrorMessage } from '@/utils/getErrorMessage'
import OrderActions from './OrderActions'
import type { Order, OrderStatus } from '@/types'

interface OrderDetailPanelProps {
  order?: Order
  loading: boolean
  error?: unknown
  pending: boolean
  onRetry: () => void
  onClose: () => void
  onStatusChange: (id: string, status: OrderStatus) => void
}

export default function OrderDetailPanel({ order, loading, error, pending, onRetry, onClose, onStatusChange }: OrderDetailPanelProps) {
  return (
    <div className="card mt-6 p-5">
      {loading && <Loader label="Loading order..." />}
      {error !== undefined && <ErrorMessage message={getErrorMessage(error)} onRetry={onRetry} />}
      {order && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">Order #{order.id.slice(-6)}</h2>
            {orderStatusBadge(order.status)}
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-ink-soft">Customer</dt><dd>{order.customerName ?? 'Not available'}</dd></div>
            <div><dt className="text-ink-soft">Phone</dt><dd>{order.customerPhone ? <a className="text-primary underline" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a> : 'Not available'}</dd></div>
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
            {order.notes && <div className="sm:col-span-2"><dt className="text-ink-soft">Notes</dt><dd>{order.notes}</dd></div>}
          </dl>
          <table className="mt-4 w-full text-sm">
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
          <OrderActions status={order.status} pending={pending} onChange={(status) => onStatusChange(order.id, status)} />
          <Button size="sm" variant="ghost" className="mt-3" onClick={onClose}>Close</Button>
        </div>
      )}
    </div>
  )
}
