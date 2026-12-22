import { Link, NavLink, Outlet, useLocation } from 'react-router'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import { useOwnerRestaurant } from './hooks/useOwner'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { cn } from '@/utils/cn'

const links = [
  { to: '/owner', label: 'Dashboard', end: true },
  { to: '/owner/restaurant', label: 'Restaurant' },
  { to: '/owner/categories', label: 'Categories' },
  { to: '/owner/products', label: 'Products' },
  { to: '/owner/orders', label: 'Orders' },
]

export default function OwnerLayout() {
  const { pathname } = useLocation()
  const restaurantQuery = useOwnerRestaurant()
  const restaurant = restaurantQuery.data ?? null

  if (restaurantQuery.isLoading) return <Loader label="Loading owner panel..." />
  if (restaurantQuery.isError) {
    return (
      <div className="container-page py-10">
        <ErrorMessage message={getErrorMessage(restaurantQuery.error)} onRetry={() => restaurantQuery.refetch()} />
      </div>
    )
  }

  if (!restaurant && pathname !== '/owner/restaurant') {
    return (
      <div className="container-page py-10">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="section-title">Create your restaurant first</h1>
          <p className="mt-2 text-sm text-ink-soft">The owner panel needs a restaurant before you can manage categories, products, or orders.</p>
          <Link to="/owner/restaurant" className="btn btn-primary mt-5">Create restaurant</Link>
        </div>
      </div>
    )
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn('rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-primary-soft text-primary-dark' : 'text-ink-soft hover:bg-muted')

  return (
    <div className="container-page py-8">
      <details className="card mb-6 p-3 md:hidden">
        <summary className="cursor-pointer text-sm font-semibold">Owner menu</summary>
        <nav className="mt-3 flex flex-col gap-1">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>{link.label}</NavLink>
          ))}
        </nav>
      </details>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="hidden md:block">
          <nav className="card sticky top-6 flex flex-col gap-1 p-3">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>{link.label}</NavLink>
            ))}
          </nav>
        </aside>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </div>
  )
}
