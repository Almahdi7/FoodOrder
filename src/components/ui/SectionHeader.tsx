import { Link } from 'react-router'
import { cn } from '@/utils/cn'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  to?: string
  linkLabel?: string
  className?: string
}

export default function SectionHeader({ title, subtitle, to, linkLabel = 'See all', className }: SectionHeaderProps) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4', className)}>
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="btn btn-ghost btn-sm shrink-0">
          {linkLabel} →
        </Link>
      )}
    </div>
  )
}
