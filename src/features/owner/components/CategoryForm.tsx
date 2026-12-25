import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '@/components/ui/Button'
import { applyServerFieldErrors } from '@/utils/serverErrors'
import { getErrorMessage } from '@/utils/getErrorMessage'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
})
type FormValues = z.infer<typeof schema>

interface CategoryFormProps {
  defaultName?: string
  submitLabel: string
  pending: boolean
  onSubmit: (name: string) => Promise<unknown>
  onSuccess?: () => void
  onCancel: () => void
}

export default function CategoryForm({ defaultName = '', submitLabel, pending, onSubmit, onSuccess, onCancel }: CategoryFormProps) {
  const [banner, setBanner] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaultName },
  })

  const submit = handleSubmit(async (values) => {
    setBanner('')
    try {
      await onSubmit(values.name.trim())
      onSuccess?.()
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) setBanner(getErrorMessage(error))
    }
  })

  return (
    <form onSubmit={submit} noValidate className="card grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-start">
      <div>
        <input className="input" placeholder="Category name" aria-label="Category name" {...register('name')} />
        {errors.name && <p className="field-error">{errors.name.message}</p>}
      </div>
      {banner && <p role="alert" className="text-sm text-danger sm:col-span-3">{banner}</p>}
      <Button type="submit" loading={isSubmitting || pending}>{submitLabel}</Button>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
    </form>
  )
}
