import { clsx } from 'clsx'
import type { LeadStage, Priority, QuotationStatus, OrderStatus } from '../../types'

const stageColors: Record<LeadStage, string> = {
  New: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  Contacted: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Qualified: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  Proposal: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Negotiation: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Won: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Lost: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

const priorityColors: Record<Priority, string> = {
  High: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Low: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

const quoteColors: Record<QuotationStatus, string> = {
  Draft: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  Sent: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

const orderColors: Record<OrderStatus, string> = {
  Confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Processing: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  Dispatched: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Delivered: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
}

interface BadgeProps {
  variant: 'stage' | 'priority' | 'quotation' | 'order' | 'tag'
  value: string
}

export function Badge({ variant, value }: BadgeProps) {
  let colorClass = 'bg-gray-500/10 text-gray-400 border-gray-500/20'

  if (variant === 'stage') colorClass = stageColors[value as LeadStage] ?? colorClass
  else if (variant === 'priority') colorClass = priorityColors[value as Priority] ?? colorClass
  else if (variant === 'quotation') colorClass = quoteColors[value as QuotationStatus] ?? colorClass
  else if (variant === 'order') colorClass = orderColors[value as OrderStatus] ?? colorClass
  else if (variant === 'tag') {
    if (value === 'VIP') colorClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    else if (value === 'Repeat') colorClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    else if (value === 'Prospect') colorClass = 'bg-sky-500/10 text-sky-400 border-sky-500/20'
    else colorClass = 'bg-gray-500/10 text-gray-400 border-gray-500/20'
  }

  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border', colorClass)}>
      {value}
    </span>
  )
}
