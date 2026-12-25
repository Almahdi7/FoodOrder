import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { applyServerFieldErrors } from '@/utils/serverErrors'
import { useOwnerRestaurant, useSaveRestaurant, useSetRestaurantOpen } from '../hooks/useOwner'
import Loader from '@/components/ui/Loader'
import Button from '@/components/ui/Button'
import type { RestaurantInput } from '@/types'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter a restaurant name'),
  address: z.string().trim().min(3, 'Enter an address'),
  description: z.string().trim().optional(),
  cuisine: z.string().trim().optional(),
  phone: z.string().trim().regex(/^[0-9+\s-]{7,15}$/, 'Enter a valid phone number').optional().or(z.literal('')),
  logo: z.string().trim().url('Enter a valid URL').refine((v) => v === '' || /^https?:\/\//.test(v), 'Use http or https').optional().or(z.literal('')),
})
type FormValues = z.infer<typeof schema>

function toPayload(values: FormValues): RestaurantInput {
  const payload: RestaurantInput = { name: values.name, address: values.address }
  for (const key of ['description', 'cuisine', 'phone', 'logo'] as const) {
    const value = values[key]?.trim()
    if (value) payload[key] = value
  }
  return payload
}

export default function OwnerRestaurant() {
  const restaurantQuery = useOwnerRestaurant()
  const save = useSaveRestaurant()
  const setOpen = useSetRestaurantOpen()
  const restaurant = restaurantQuery.data ?? null
  const [formError, setFormError] = useState('')
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: restaurant
      ? { name: restaurant.name, address: restaurant.address, description: restaurant.description ?? '', cuisine: restaurant.cuisine ?? '', phone: restaurant.phone ?? '', logo: restaurant.logo ?? '' }
      : { name: '', address: '' },
  })

  if (restaurantQuery.isLoading) return <Loader label="Loading restaurant..." />
  if (restaurantQuery.isError) return <p className="text-danger">{getErrorMessage(restaurantQuery.error)}</p>

  const onSubmit = handleSubmit(async (values) => {
    setFormError('')
    try {
      await save.mutateAsync({ id: restaurant?.id, values: toPayload(values) })
      if (restaurant) reset({ ...values })
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) setFormError(getErrorMessage(error))
    }
  })

  return (
    <div className="card max-w-2xl p-6">
      <h1 className="page-title">{restaurant ? 'Restaurant profile' : 'Create your restaurant'}</h1>
      <form onSubmit={onSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="r-name">Name</label><input id="r-name" className="input" {...register('name')} />{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
        <div><label className="label" htmlFor="r-cuisine">Cuisine</label><input id="r-cuisine" className="input" {...register('cuisine')} />{errors.cuisine && <p className="field-error">{errors.cuisine.message}</p>}</div>
        <div className="sm:col-span-2"><label className="label" htmlFor="r-address">Address</label><input id="r-address" className="input" {...register('address')} />{errors.address && <p className="field-error">{errors.address.message}</p>}</div>
        <div><label className="label" htmlFor="r-phone">Phone</label><input id="r-phone" className="input" {...register('phone')} />{errors.phone && <p className="field-error">{errors.phone.message}</p>}</div>
        <div><label className="label" htmlFor="r-logo">Logo URL</label><input id="r-logo" className="input" {...register('logo')} />{errors.logo && <p className="field-error">{errors.logo.message}</p>}</div>
        <div className="sm:col-span-2"><label className="label" htmlFor="r-desc">Description</label><textarea id="r-desc" className="input" rows={3} {...register('description')} />{errors.description && <p className="field-error">{errors.description.message}</p>}</div>
        {formError && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger sm:col-span-2">{formError}</p>}
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit" loading={isSubmitting || save.isPending}>{restaurant ? 'Save changes' : 'Create restaurant'}</Button>
          {restaurant && (
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={restaurant.isOpen} disabled={setOpen.isPending} onChange={(e) => setOpen.mutate({ id: restaurant.id, isOpen: e.target.checked })} />
              Open for orders
            </label>
          )}
        </div>
      </form>
    </div>
  )
}
