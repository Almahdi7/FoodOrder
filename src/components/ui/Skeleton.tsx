import { cn } from '@/utils/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />
}

export function SkeletonText({ lines = 2, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('grid gap-2', className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={cn('h-3', index === lines - 1 && lines > 1 && 'w-2/3')} />
      ))}
    </div>
  )
}

export function SkeletonCard({ variant = 'restaurant' }: { variant?: 'restaurant' | 'product' }) {
  if (variant === 'product') {
    return (
      <div className="card flex overflow-hidden p-4" aria-hidden="true">
        <Skeleton className="h-28 w-28 shrink-0 rounded-lg sm:h-32 sm:w-32" />
        <div className="flex flex-1 flex-col justify-between p-4">
          <SkeletonText lines={2} />
          <Skeleton className="mt-3 h-4 w-16" />
        </div>
      </div>
    )
  }
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="grid gap-2 p-4">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
        <SkeletonText lines={1} />
      </div>
    </div>
  )
}
