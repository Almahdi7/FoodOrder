import { cn } from '@/utils/cn'
import type { OrderStatus } from '@/types'

export const orderStatusMeta: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-warning-soft text-warning' },
  confirmed: { label: 'Confirmed', className: 'bg-info-soft text-info' },
  preparing: { label: 'Preparing', className: 'bg-primary-soft text-primary-dark' },
  out_for_delivery: { label: 'Out for delivery', className: 'bg-accent-soft text-accent' },
  delivered: { label: 'Delivered', className: 'bg-success-soft text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-danger-soft text-danger' },
}

export function orderStatusBadge(status: OrderStatus) {
  const meta = orderStatusMeta[status]
  return <span className={cn('badge', meta.className)}>{meta.label}</span>
}
