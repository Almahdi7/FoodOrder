import { Link } from 'react-router'
import { cn } from '@/utils/cn'
import RemoteImage from '@/components/ui/RemoteImage'
import { OpenClosedBadge } from '@/components/ui/badges'
import type { Restaurant } from './types'

interface RestaurantCardProps {
  restaurant: Restaurant
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const { id, name, cuisine, description, address, logo, isOpen } = restaurant

  return (
    <Link
      to={`/restaurants/${id}`}
      className="card block overflow-hidden transition-shadow hover:shadow-pop"
    >
      <div className="relative">
        <RemoteImage src={logo} alt={name} aspect="4/3" className={cn('h-40 w-full', !isOpen && 'grayscale')} />
        <span className="absolute left-3 top-3">
          <OpenClosedBadge isOpen={isOpen} />
        </span>
      </div>

      <div className="p-4">
        <h2 className="section-title">{name}</h2>
        <p className="mt-1 text-sm text-ink-soft">{cuisine}</p>
        <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{description ?? ''}</p>
        <p className="mt-3 border-t border-line pt-3 text-xs text-ink-soft">{address}</p>
      </div>
    </Link>
  )
}
