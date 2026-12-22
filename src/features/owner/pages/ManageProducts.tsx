import { useState } from 'react'
import { Link } from 'react-router'
import Loader from '@/components/ui/Loader'
import ErrorMessage from '@/components/ui/ErrorMessage'
import Button from '@/components/ui/Button'
import SearchBar from '@/components/SearchBar'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import ProductFormModal from '../components/ProductFormModal'
import ProductsTable from '../components/ProductsTable'
import { useDebounce } from '@/hooks/useDebounce'
import { getErrorMessage } from '@/utils/getErrorMessage'
import {
  useDeleteProduct, useOwnerCategories, useOwnerProducts, useOwnerRestaurant,
  useSaveProduct, useSetProductAvailable,
} from '../hooks/useOwner'
import type { Product } from '@/types'

export default function ManageProducts() {
  const restaurantId = useOwnerRestaurant().data?.id ?? ''
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<null | 'create' | Product>(null)
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null)
  const debounced = useDebounce(search)
  const categoriesQuery = useOwnerCategories(restaurantId)
  const productsQuery = useOwnerProducts(restaurantId, { page, limit: 10, search: debounced || undefined, categoryId: categoryId || undefined })
  const save = useSaveProduct(restaurantId)
  const setAvailable = useSetProductAvailable(restaurantId)
  const remove = useDeleteProduct(restaurantId)
  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data?.data ?? []
  const meta = productsQuery.data?.meta
  const editingProduct = editing && editing !== 'create' ? editing : null
  const editingId = editingProduct?.id

  if (productsQuery.isLoading && !productsQuery.data) return <Loader label="Loading products..." />
  if (productsQuery.isError) return <ErrorMessage message={getErrorMessage(productsQuery.error)} onRetry={() => productsQuery.refetch()} />

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Products</h1>
        {categories.length === 0 ? (
          <p className="text-sm text-ink-soft">Add a <Link to="/owner/categories" className="text-primary underline">category</Link> first.</p>
        ) : <Button onClick={() => setEditing('create')}>Add product</Button>}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <SearchBar value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search products" className="max-w-xs" />
        <select className="input max-w-xs" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1) }} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </div>

      {(remove.isError || setAvailable.isError) && (
        <p role="alert" className="mt-3 text-sm text-danger">{getErrorMessage(remove.error ?? setAvailable.error)}</p>
      )}

      {products.length === 0 ? <p className="mt-6 text-ink-soft">No products found.</p> : (
        <ProductsTable
          products={products}
          categories={categories}
          toggling={setAvailable.isPending}
          onEdit={(product) => setEditing(product)}
          onDelete={setConfirmDelete}
          onToggleAvailable={(product, isAvailable) => setAvailable.mutate({ id: product.id, isAvailable })}
        />
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
          <span className="text-sm text-ink-soft">Page {meta.page} of {meta.totalPages}</span>
          <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button>
        </div>
      )}

      <ProductFormModal
        open={editing !== null}
        categories={categories}
        initial={editingProduct}
        pending={save.isPending}
        onSubmit={(values) => save.mutateAsync({ id: editingId, values })}
        onSuccess={() => setEditing(null)}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete product"
        message={confirmDelete ? `Delete "${confirmDelete.name}"?` : ''}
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
