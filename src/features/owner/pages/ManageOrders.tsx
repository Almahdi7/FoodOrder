import { useState } from 'react'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import Button from '@/components/ui/Button'
import OrderDetailPanel from '../components/OrderDetailPanel'
import { orderStatusBadge } from '@/utils/orderStatus'
import { ORDER_STATUS_LABELS } from '@/utils/orderTransitions'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { useOwnerOrder, useOwnerOrders, useSetOrderStatus } from '../hooks/useOwner'
import type { OrderStatus } from '@/types'

const statusTabs: Array<'all' | OrderStatus> = ['all', 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']

export default function ManageOrders() {
  const [status, setStatus] = useState<'all' | OrderStatus>('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState('')
  const ordersQuery = useOwnerOrders({ page, limit: 10, status: status === 'all' ? undefined : status })
  const detailQuery = useOwnerOrder(selectedId)
  const setStatusMutation = useSetOrderStatus()
  const orders = ordersQuery.data?.data ?? []
  const meta = ordersQuery.data?.meta
  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div>
      <h1 className="page-title">Orders</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <Button key={tab} size="sm" variant={status === tab ? 'primary' : 'outline'} onClick={() => { setStatus(tab); setPage(1) }}>
            {tab === 'all' ? 'All' : ORDER_STATUS_LABELS[tab]}
          </Button>
        ))}
      </div>

      {setStatusMutation.isError && <p role="alert" className="mt-3 text-sm text-danger">{getErrorMessage(setStatusMutation.error)}</p>}
      {ordersQuery.isLoading && <Loader label="Loading orders..." />}
      {ordersQuery.isError && <ErrorMessage message={getErrorMessage(ordersQuery.error)} onRetry={() => ordersQuery.refetch()} />}
      {!ordersQuery.isLoading && !ordersQuery.isError && orders.length === 0 && <p className="mt-6 text-ink-soft">No orders found.</p>}

      {orders.length > 0 && (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-ink-soft">
                <th className="p-3 text-start">Order</th>
                <th className="p-3 text-start">Customer</th>
                <th className="p-3 text-start">Items</th>
                <th className="p-3 text-start">Total</th>
                <th className="p-3 text-start">Status</th>
                <th className="p-3 text-start">Date</th>
                <th className="p-3 text-start">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-0">
                  <td className="p-3 font-mono">#{order.id.slice(-6)}</td>
                  <td className="p-3">{order.customerName ?? 'Not available'}</td>
                  <td className="p-3">{order.items.length}</td>
                  <td className="p-3 font-semibold">${order.total.toFixed(2)}</td>
                  <td className="p-3">{orderStatusBadge(order.status)}</td>
                  <td className="p-3">{dateFormat.format(new Date(order.createdAt))}</td>
                  <td className="p-3"><Button size="sm" variant="outline" onClick={() => setSelectedId(order.id)}>View</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
          <span className="text-sm text-ink-soft">Page {meta.page} of {meta.totalPages}</span>
          <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      )}

      {selectedId && (
        <OrderDetailPanel
          order={detailQuery.data}
          loading={detailQuery.isLoading}
          error={detailQuery.isError ? detailQuery.error : undefined}
          pending={setStatusMutation.isPending}
          onRetry={() => detailQuery.refetch()}
          onClose={() => setSelectedId('')}
          onStatusChange={(id, next) => setStatusMutation.mutate({ id, status: next })}
        />
      )}
    </div>
  )
}
