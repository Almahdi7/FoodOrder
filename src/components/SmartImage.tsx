import { useState } from 'react'

interface SmartImageProps {
  src?: string
  alt: string
  fallback: string
  className?: string
  loading?: 'lazy' | 'eager'
}

export default function SmartImage({ src, alt, fallback, className, loading = 'lazy' }: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = src !== undefined && failedSrc === src
  const resolved = src && !failed ? src : fallback

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      onError={() => {
        if (src) setFailedSrc(src)
      }}
      className={className}
    />
  )
}
