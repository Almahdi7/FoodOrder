import { useState } from 'react'
import { Utensils } from 'lucide-react'
import { cn } from '@/utils/cn'

type Aspect = '16/9' | '4/3' | '1/1' | '3/2'

const aspectClass: Record<Aspect, string> = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '3/2': 'aspect-[3/2]',
}

interface RemoteImageProps {
  src?: string
  alt: string
  aspect?: Aspect
  className?: string
}

export default function RemoteImage({ src, alt, aspect = '4/3', className }: RemoteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = src !== undefined && failedSrc === src
  const resolved = src && !failed ? src : null

  if (!resolved) {
    return (
      <div className={cn('flex w-full items-center justify-center bg-muted', aspectClass[aspect], className)} role="img" aria-label={alt}>
        <Utensils className="h-10 w-10 text-ink-soft" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(resolved)}
      className={cn('w-full object-cover', aspectClass[aspect], className)}
    />
  )
}
