import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '@/components/ui/Button'
import { applyServerFieldErrors } from '@/utils/serverErrors'
import { getErrorMessage } from '@/utils/getErrorMessage'
import type { Category, Product } from '@/types'
import type { ProductInput } from '@/api/ownerProductService'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  categoryId: z.string().min(1, 'Select a category'),
  price: z.string().trim().min(1, 'Price is required').refine((value) => {
    const price = Number(value)
    return Number.isFinite(price) && price >= 0.01 && Math.round(price * 100) === price * 100
  }, 'Enter a price of at least 0.01 with up to 2 decimals'),
  description: z.string().optional(),
  image: z.string().trim().refine((value) => value === '' || /^https?:\/\/\S+$/i.test(value), 'Enter a valid http or https URL').optional(),
  isAvailable: z.boolean(),
})
type FormValues = z.infer<typeof schema>

interface ProductFormModalProps {
  open: boolean
  categories: Category[]
  initial?: Product | null
  pending: boolean
  onSubmit: (values: ProductInput) => Promise<unknown>
  onSuccess?: () => void
  onClose: () => void
}

export default function ProductFormModal({ open, categories, initial, pending, onSubmit, onSuccess, onClose }: ProductFormModalProps) {
  const [banner, setBanner] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? '',
      categoryId: initial?.categoryId ?? '',
      price: initial ? String(initial.price) : '',
      description: initial?.description ?? '',
      image: initial?.image ?? '',
      isAvailable: initial?.isAvailable ?? true,
    },
  })

  if (!open) return null

  const submit = handleSubmit(async (values) => {
    setBanner('')
    const input: ProductInput = {
      name: values.name.trim(),
      categoryId: values.categoryId,
      price: Number(values.price),
      isAvailable: values.isAvailable,
    }
    if (values.description?.trim()) input.description = values.description.trim()
    if (values.image?.trim()) input.image = values.image.trim()
    try {
      await onSubmit(input)
      onSuccess?.()
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) setBanner(getErrorMessage(error))
    }
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={(event) => { if (event.target === event.currentTarget && !pending) onClose() }}>
      <form onSubmit={submit} noValidate className="card grid max-h-[90vh] w-full max-w-lg gap-3 overflow-y-auto p-6 sm:grid-cols-2">
        <h2 className="section-title sm:col-span-2">{initial ? 'Edit product' : 'Add product'}</h2>
        <div className="sm:col-span-2">
          <input className="input" placeholder="Name" aria-label="Product name" {...register('name')} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <select className="input" aria-label="Category" {...register('categoryId')}>
            <option value="">Select category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {errors.categoryId && <p className="field-error">{errors.categoryId.message}</p>}
        </div>
        <div>
          <input className="input" placeholder="Price" inputMode="decimal" aria-label="Price" {...register('price')} />
          {errors.price && <p className="field-error">{errors.price.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <input className="input" placeholder="Image URL (optional)" aria-label="Image URL" {...register('image')} />
          {errors.image && <p className="field-error">{errors.image.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <textarea className="input" placeholder="Description (optional)" rows={2} aria-label="Description" {...register('description')} />
          {errors.description && <p className="field-error">{errors.description.message}</p>}
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" className="h-4 w-4 accent-primary" {...register('isAvailable')} /> Available
        </label>
        {banner && <p role="alert" className="text-sm text-danger sm:col-span-2">{banner}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={isSubmitting || pending}>{initial ? 'Save changes' : 'Add product'}</Button>
          <Button variant="ghost" disabled={pending} onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </div>
  )
}
