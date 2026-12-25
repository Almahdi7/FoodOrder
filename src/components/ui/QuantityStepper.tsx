import { Minus, Plus } from 'lucide-react'
import { cn } from '@/utils/cn'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label?: string
  className?: string
}

export default function QuantityStepper({ value, onChange, min = 1, max = 99, label = 'Quantity', className }: QuantityStepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next))
  const btn = 'btn btn-outline btn-sm flex h-8 w-8 items-center justify-center p-0'
  return (
    <div className={cn('flex items-center gap-2', className)} role="group" aria-label={label}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
