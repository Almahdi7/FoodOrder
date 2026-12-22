import { useState } from 'react'
import Button from '@/components/ui/Button'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import CategoryForm from '../components/CategoryForm'
import CategoryList from '../components/CategoryList'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { useDeleteCategory, useOwnerCategories, useOwnerRestaurant, useSaveCategory } from '../hooks/useOwner'
import type { Category } from '@/types'

type CategoryFormState = { mode: 'add' } | { mode: 'rename'; category: Category }

export default function ManageCategories() {
  const restaurantId = useOwnerRestaurant().data?.id ?? ''
  const categoriesQuery = useOwnerCategories(restaurantId)
  const save = useSaveCategory(restaurantId)
  const remove = useDeleteCategory(restaurantId)
  const [form, setForm] = useState<CategoryFormState | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null)
  const categories = categoriesQuery.data ?? []

  if (categoriesQuery.isLoading) return <Loader label="Loading categories..." />
  if (categoriesQuery.isError) return <ErrorMessage message={getErrorMessage(categoriesQuery.error)} onRetry={() => categoriesQuery.refetch()} />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Categories</h1>
        <Button onClick={() => setForm({ mode: 'add' })}>Add category</Button>
      </div>

      {form && (
        <div className="mt-4">
          <CategoryForm
            key={form.mode === 'rename' ? form.category.id : 'add'}
            defaultName={form.mode === 'rename' ? form.category.name : ''}
            submitLabel={form.mode === 'rename' ? 'Save' : 'Add category'}
            pending={save.isPending}
            onSubmit={(name) => save.mutateAsync({ id: form.mode === 'rename' ? form.category.id : undefined, name })}
            onSuccess={() => setForm(null)}
            onCancel={() => setForm(null)}
          />
        </div>
      )}

      {remove.isError && <p role="alert" className="mt-3 text-sm text-danger">{getErrorMessage(remove.error)}</p>}

      {categories.length === 0 ? (
        <p className="mt-6 text-ink-soft">No categories yet. Add one before creating products.</p>
      ) : (
        <CategoryList categories={categories} onRename={(category) => setForm({ mode: 'rename', category })} onDelete={setConfirmDelete} />
      )}

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete category"
        message={confirmDelete ? `Delete "${confirmDelete.name}"? Products in this category may block deletion.` : ''}
        confirmLabel="Delete"
        pending={remove.isPending}
        onConfirm={() => {
          if (confirmDelete) remove.mutate(confirmDelete.id, { onSettled: () => setConfirmDelete(null) })
        }}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  )
}
