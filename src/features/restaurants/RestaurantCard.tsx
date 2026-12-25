import { Link } from 'react-router'
import { cn } from '@/utils/cn'
import SmartImage from '@/components/SmartImage'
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
        <SmartImage
          src={logo}
          alt={name}
          fallback="/images/restaurant.svg"
          className={cn('h-40 w-full object-cover', !isOpen && 'grayscale')}
        />
        <span
          className={cn(
            'badge absolute left-3 top-3',
            isOpen ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger',
          )}
        >
          {isOpen ? 'Open' : 'Closed'}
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
