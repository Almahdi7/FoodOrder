import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SkeletonCard } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import { Search } from 'lucide-react'
import ErrorMessage from '@/components/ui/ErrorMessage'
import SearchBar from '@/components/SearchBar'
import { useDebounce } from '@/hooks/useDebounce'
import { useRestaurants } from './useRestaurants'
import RestaurantCard from './RestaurantCard'
import CuisineFilter from './CuisineFilter'

const PAGE_LIMIT = 12

export default function RestaurantsPage() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') ?? '')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search)

  const cuisineOptionsQuery = useRestaurants({ limit: 100 })
  const cuisines = useMemo(() => {
    const set = new Set(
      (cuisineOptionsQuery.data?.data ?? []).map((restaurant) => restaurant.cuisine),
    )
    if (cuisine) set.add(cuisine)
    return Array.from(set).sort()
  }, [cuisineOptionsQuery.data, cuisine])

  const { data, isLoading, isError, refetch } = useRestaurants({
    search: debouncedSearch,
    cuisine,
    page,
    limit: PAGE_LIMIT,
  })

  const restaurants = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="container-page py-10">
      <h1 className="page-title mb-6">Restaurants</h1>

      <SearchBar
        value={search}
        onChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        placeholder="Search restaurants by name"
        className="mb-4 max-w-md"
      />

      <div className="mb-6">
        <CuisineFilter
          options={cuisines}
          value={cuisine}
          onChange={(value) => {
            setCuisine(value)
            setPage(1)
          }}
        />
      </div>

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading restaurants">
          {Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} />)}
        </div>
      )}

      {isError && (
        <ErrorMessage message="Could not load restaurants." onRetry={() => refetch()} />
      )}

      {data && restaurants.length === 0 && (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No restaurants found"
          text="Try a different search or cuisine."
        />
      )}

      {restaurants.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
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
            Page {meta.page} of {meta.totalPages} · {meta.total} restaurants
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
