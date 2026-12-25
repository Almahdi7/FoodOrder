import { cn } from '@/utils/cn'
import { orderStatusMeta } from '@/utils/orderStatus'
import type { OrderStatus } from '@/types'

export function OpenClosedBadge({ isOpen }: { isOpen: boolean }) {
  return (
    <span className={cn('badge', isOpen ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger')}>
      {isOpen ? 'Open' : 'Closed'}
    </span>
  )
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = orderStatusMeta[status]
  return <span className={cn('badge', meta.className)}>{meta.label}</span>
}
