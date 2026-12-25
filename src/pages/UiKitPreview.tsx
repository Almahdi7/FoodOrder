import { useState } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import RemoteImage from '@/components/ui/RemoteImage'
import { Skeleton, SkeletonCard, SkeletonText } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import QuantityStepper from '@/components/ui/QuantityStepper'
import { OpenClosedBadge, StatusBadge } from '@/components/ui/badges'
import SectionHeader from '@/components/ui/SectionHeader'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/useToast'
import { UtensilsCrossed, MapPin, ShoppingBag } from 'lucide-react'

export default function UiKitPreview() {
  const toast = useToast()
  const [qty, setQty] = useState(2)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="container-page flex flex-col gap-10 py-10">
      <h1 className="page-title">UI Kit</h1>

      <section>
        <h2 className="section-title mb-3">Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button><Button size="sm">Small</Button><Button size="lg">Large</Button>
          <Button loading>Loading</Button><Button disabled>Disabled</Button>
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Inputs</h2>
        <div className="grid max-w-md gap-4">
          <Input label="Email" type="email" placeholder="you@example.com" />
          <Input label="Password" type="password" error="Use at least 6 characters" />
          <Input label="Disabled" disabled defaultValue="Can't edit this" />
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">RemoteImage</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <RemoteImage src="/images/food.svg" alt="Sample dish" aspect="4/3" />
          <RemoteImage src="" alt="Missing image" aspect="1/1" />
          <RemoteImage src="https://invalid.example/broken.png" alt="Broken image" aspect="3/2" />
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Skeletons</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard variant="product" />
          <div className="card p-4"><SkeletonText lines={3} /></div>
        </div>
        <Skeleton className="mt-4 h-10 w-48" />
      </section>

      <section>
        <h2 className="section-title mb-3">Badges</h2>
        <div className="flex flex-wrap gap-2">
          <OpenClosedBadge isOpen />
          <OpenClosedBadge isOpen={false} />
          <StatusBadge status="pending" />
          <StatusBadge status="delivered" />
          <StatusBadge status="cancelled" />
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">QuantityStepper</h2>
        <QuantityStepper value={qty} onChange={setQty} label="Demo quantity" />
      </section>

      <section>
        <h2 className="section-title mb-3">SectionHeader</h2>
        <SectionHeader title="Restaurants" subtitle="Browse local places" to="/restaurants" />
      </section>

      <section>
        <h2 className="section-title mb-3">EmptyState</h2>
        <EmptyState icon={<UtensilsCrossed className="h-6 w-6" aria-hidden="true" />} title="Nothing here yet" text="This is how empty states look." action={<Button size="sm">Take an action</Button>} />
        <EmptyState icon={<MapPin className="h-6 w-6" aria-hidden="true" />} title="No addresses" text="Add a delivery address." />
        <EmptyState icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />} title="No orders" text="Place an order to see it here." />
      </section>

      <section>
        <h2 className="section-title mb-3">Toast</h2>
        <div className="flex flex-wrap gap-3">
          <Button size="sm" onClick={() => toast.success('Saved successfully')}>Success toast</Button>
          <Button size="sm" variant="danger" onClick={() => toast.error('Something went wrong')}>Error toast</Button>
          <Button size="sm" variant="outline" onClick={() => toast.info('Here is some info')}>Info toast</Button>
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Loader / Error / Dialog</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card"><Loader /></div>
          <ErrorMessage message="Could not load data. Please try again." onRetry={() => toast.info('Retrying...')} />
        </div>
        <Button variant="outline" className="mt-4" onClick={() => setConfirmOpen(true)}>Open confirm dialog</Button>
        <ConfirmDialog open={confirmOpen} title="Confirm action" message="This is a sample confirmation dialog." confirmLabel="Confirm" onConfirm={() => setConfirmOpen(false)} onClose={() => setConfirmOpen(false)} />
      </section>
    </div>
  )
}
