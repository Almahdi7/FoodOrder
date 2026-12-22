import Button from '@/components/ui/Button'
import type { Category } from '@/types'

interface CategoryListProps {
  categories: Category[]
  onRename: (category: Category) => void
  onDelete: (category: Category) => void
}

export default function CategoryList({ categories, onRename, onDelete }: CategoryListProps) {
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {categories.map((category) => (
        <li key={category.id} className="card flex items-center justify-between gap-3 p-4">
          <span className="font-medium">{category.name}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => onRename(category)}>Rename</Button>
            <Button size="sm" variant="ghost" onClick={() => onDelete(category)}>Delete</Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
