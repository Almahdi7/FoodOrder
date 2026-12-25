import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Skeleton, SkeletonCard, SkeletonText } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { UtensilsCrossed } from 'lucide-react'
import ErrorMessage from '@/components/ui/ErrorMessage'
import SearchBar from '@/components/SearchBar'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/utils/cn'
import { useCategories, useProducts, useRestaurant } from './useMenu'
import ProductCard from './ProductCard'
import CategoryFilter from './CategoryFilter'
import RemoteImage from '@/components/ui/RemoteImage'

const PAGE_LIMIT = 12

export default function RestaurantMenuPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search)

  const restaurantQuery = useRestaurant(id)
  const categoriesQuery = useCategories(id)
  const productsQuery = useProducts(id, {
    categoryId: categoryId || undefined,
    search: debouncedSearch,
    page,
    limit: PAGE_LIMIT,
  })

  if (restaurantQuery.isLoading) {
    return (
      <div className="container-page py-8" aria-label="Loading restaurant">
        <Skeleton className="mb-4 h-8 w-40" />
        <div className="card overflow-hidden">
          <Skeleton className="h-48 w-full rounded-none sm:h-64" />
          <div className="grid gap-3 p-5">
            <Skeleton className="h-6 w-1/2" />
            <SkeletonText lines={2} />
          </div>
        </div>
      </div>
    )
  }

  if (restaurantQuery.isError || !restaurantQuery.data) {
    return (
      <div className="container-page py-10">
        <ErrorMessage
          message="Could not load this restaurant."
          onRetry={() => restaurantQuery.refetch()}
        />
        <Link to="/restaurants" className="btn btn-outline btn-sm mt-4">
          Back to restaurants
        </Link>
      </div>
    )
  }

  const restaurant = restaurantQuery.data
  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data?.data ?? []
  const meta = productsQuery.data?.meta
  const hasFilters = categoryId !== '' || debouncedSearch !== ''

  return (
    <div className="container-page py-8">
      <Link to="/restaurants" className="btn btn-ghost btn-sm mb-4">
        ← Back to restaurants
      </Link>

      <div className="card overflow-hidden">
        <div className="h-48 w-full bg-muted sm:h-64">
          <RemoteImage src={restaurant.logo} alt={restaurant.name} aspect="16/9" className="h-full" />
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title">{restaurant.name}</h1>
            <span
              className={cn(
                'badge',
                restaurant.isOpen
                  ? 'bg-success-soft text-success'
                  : 'bg-danger-soft text-danger',
              )}
            >
              {restaurant.isOpen ? 'Open' : 'Closed'}
            </span>
          </div>
          <p className="mt-1 text-ink-soft">{restaurant.cuisine}</p>
          {restaurant.description && <p className="mt-2 text-sm">{restaurant.description}</p>}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
            <span>{restaurant.address}</span>
            {restaurant.phone && <span>{restaurant.phone}</span>}
          </div>
        </div>
      </div>

      <h2 className="section-title mb-4 mt-8">Menu</h2>

      <SearchBar
        value={search}
        onChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        placeholder="Search the menu"
        className="mb-4 max-w-md"
      />

      {categories.length > 0 && (
        <div className="mb-6">
          <CategoryFilter
            categories={categories}
            value={categoryId}
            onChange={(value) => {
              setCategoryId(value)
              setPage(1)
            }}
          />
        </div>
      )}

      {productsQuery.isLoading && (
        <div className="grid gap-4 sm:grid-cols-2" aria-label="Loading menu">
          {Array.from({ length: 4 }, (_, index) => <SkeletonCard key={index} variant="product" />)}
        </div>
      )}

      {productsQuery.isError && (
        <ErrorMessage
          message="Could not load the menu."
          onRetry={() => productsQuery.refetch()}
        />
      )}

      {products.length === 0 && !productsQuery.isLoading && !productsQuery.isError && (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" aria-hidden="true" />}
          title={hasFilters ? 'No items match your search' : 'No items yet'}
          text={hasFilters ? 'Try a different search or category.' : 'This restaurant has not added any items yet.'}
        />
      )}

      {products.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={meta.page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </button>
          <span className="text-sm text-ink-soft">
            Page {meta.page} of {meta.totalPages} · {meta.total} items
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={meta.page >= meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
