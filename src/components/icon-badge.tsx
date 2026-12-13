import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Ícone colorido sobre um fundo claro da mesma cor. */
export function IconBadge({
  icon: Icon,
  color,
  className,
}: {
  icon: LucideIcon
  color: string
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn('grid size-[34px] shrink-0 place-items-center rounded-[10px]', className)}
      style={{ color, background: `color-mix(in srgb, ${color} 15%, transparent)` }}
    >
      <Icon className="size-[18px]" />
    </span>
  )
}
