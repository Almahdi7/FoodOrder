import Button from '@/components/ui/Button'
import SmartImage from '@/components/SmartImage'
import type { Category, Product } from '@/types'

interface ProductsTableProps {
  products: Product[]
  categories: Category[]
  toggling: boolean
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onToggleAvailable: (product: Product, isAvailable: boolean) => void
}

export default function ProductsTable({ products, categories, toggling, onEdit, onDelete, onToggleAvailable }: ProductsTableProps) {
  return (
    <div className="card mt-5 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-start text-ink-soft">
            <th className="p-3 text-start">Name</th>
            <th className="p-3 text-start">Category</th>
            <th className="p-3 text-start">Price</th>
            <th className="p-3 text-start">Available</th>
            <th className="p-3 text-start">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-line last:border-0">
              <td className="p-3">
                <div className="flex items-center gap-3">
                  <SmartImage src={product.image} alt={product.name} fallback="/images/food.svg" className="h-10 w-10 rounded object-cover" />
                  <span className="font-medium">{product.name}</span>
                </div>
              </td>
              <td className="p-3">{categories.find((category) => category.id === product.categoryId)?.name ?? '—'}</td>
              <td className="p-3">${product.price.toFixed(2)}</td>
              <td className="p-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={product.isAvailable}
                  disabled={toggling}
                  onChange={(event) => onToggleAvailable(product, event.target.checked)}
                  aria-label={`Available ${product.name}`}
                />
              </td>
              <td className="p-3">
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => onEdit(product)}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => onDelete(product)}>Delete</Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
