import { useState } from 'react'
import Button from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { ORDER_STATUS_LABELS, ORDER_TRANSITIONS } from '@/utils/orderTransitions'
import type { OrderStatus } from '@/types'

interface OrderActionsProps {
  status: OrderStatus
  pending: boolean
  onChange: (status: OrderStatus) => void
}

export default function OrderActions({ status, pending, onChange }: OrderActionsProps) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const transitions = ORDER_TRANSITIONS[status]

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        {transitions.map((next) =>
          next === 'cancelled' ? (
            <Button key={next} size="sm" variant="danger" disabled={pending} onClick={() => setConfirmCancel(true)}>
              {ORDER_STATUS_LABELS[next]}
            </Button>
          ) : (
            <Button key={next} size="sm" variant="primary" loading={pending} onClick={() => onChange(next)}>
              {ORDER_STATUS_LABELS[next]}
            </Button>
          ),
        )}
      </div>
      <ConfirmDialog
        open={confirmCancel}
        title="Cancel order"
        message="Cancel this order? This cannot be undone."
        confirmLabel="Cancel order"
        pending={pending}
        onConfirm={() => { onChange('cancelled'); setConfirmCancel(false) }}
        onClose={() => setConfirmCancel(false)}
      />
    </>
  )
}
