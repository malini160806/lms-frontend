import * as React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface BreadcrumbItemData {
  label: string
  to?: string
}

export function Breadcrumb({ items, className }: { items: BreadcrumbItemData[]; className?: string }) {
  return (
    <nav className={cn('breadcrumb-nav', className)} aria-label="Breadcrumb">
      {items.map((item, idx) => (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <ChevronRight className="ui-button-icon" aria-hidden="true" />}
          {item.to && idx !== items.length - 1 ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span className="breadcrumb-current" aria-current="page">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}
