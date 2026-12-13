/** Peças visuais repetidas em várias telas. */
import type { ComponentProps, ReactNode } from 'react'
import { IconBadge } from '@/components/icon-badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { iconOf } from './icons'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('mt-3.5 rounded-2xl border bg-card p-[18px] shadow-sm', className)}
      {...props}
    />
  )
}

export function CardHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {children}
    </div>
  )
}

export function LinkButton(props: ComponentProps<typeof Button>) {
  return <Button variant="ghost" size="sm" className="h-9 text-sm text-primary" {...props} />
}

export function SmallButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button size="sm" className={cn('h-9 rounded-[11px] px-3 text-sm', className)} {...props} />
  )
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <IconBadge {...iconOf(name)} className={cn('size-[38px] rounded-[11px]', className)} />
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: string
  title: string
  children: ReactNode
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="px-2 pt-[22px] pb-2 text-center text-sm text-muted-foreground">
      <Avatar name={icon} className="mx-auto mb-2.5 size-12 rounded-[14px]" />
      <b className="mb-0.5 block text-[15px] font-semibold text-foreground">{title}</b>
      {children}
      {action && (
        <Button className="mx-auto mt-3.5 flex h-11 px-4" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

/** Barra de progresso; `value` vai de 0 a 1. */
export function ProgressBar({
  value,
  color = 'linear-gradient(90deg,#fbbf24,#f97316)',
  over = false,
  className,
}: {
  value: number
  color?: string
  over?: boolean
  className?: string
}) {
  return (
    <div className={cn('my-2 h-2.5 overflow-hidden rounded-full bg-muted', className)}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${value * 100}%`, background: over ? 'var(--destructive)' : color }}
      />
    </div>
  )
}

/** Linha de gráfico: rótulo, barra e valor. */
export function BarRow({
  label,
  value,
  ratio,
  color = 'var(--ok)',
  dot = false,
  negative = false,
}: {
  label: string
  value: string
  ratio: number
  color?: string
  dot?: boolean
  negative?: boolean
}) {
  return (
    <div
      className={cn(
        'grid items-center gap-2.5 py-1.5 text-sm',
        dot ? 'grid-cols-[7.5em_minmax(0,1fr)_auto]' : 'grid-cols-[5.5em_minmax(0,1fr)_auto]',
      )}
    >
      <span className="flex items-center gap-[7px] truncate">
        {dot && <i className="size-2 shrink-0 rounded-full" style={{ background: color }} />}
        {label}
      </span>
      <ProgressBar value={ratio} color={color} over={negative} className="my-0" />
      <b className={cn('text-right font-medium whitespace-nowrap', negative && 'text-destructive')}>
        {value}
      </b>
    </div>
  )
}

const PILL = {
  late: 'text-destructive bg-destructive/15',
  soon: 'text-warn bg-amber-500/20',
  paid: 'text-ok bg-ok/15',
}

export function Pill({ tone, children }: { tone: keyof typeof PILL; children: ReactNode }) {
  return (
    <span
      className={cn(
        'mr-1.5 inline-block rounded-full px-2 py-px text-[11.5px] leading-relaxed font-semibold whitespace-nowrap',
        PILL[tone],
      )}
    >
      {children}
    </span>
  )
}

/** Linha clicável de uma lista: ícone, texto, valor e um controle opcional. */
export function Row({
  icon,
  title,
  subtitle,
  value,
  valueClass,
  done = false,
  trailing,
  onClick,
}: {
  icon: string
  title: string
  subtitle?: ReactNode
  value?: ReactNode
  valueClass?: string
  done?: boolean
  trailing?: ReactNode
  onClick: () => void
}) {
  return (
    <div className="flex items-center gap-3 border-b px-0.5 py-[11px] last:border-b-0">
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <Avatar name={icon} />
        <span className="min-w-0 flex-1">
          <b
            className={cn(
              'block truncate font-medium',
              done && 'text-muted-foreground line-through',
            )}
          >
            {title}
          </b>
          {subtitle && (
            <small className="block text-[13px] text-muted-foreground">{subtitle}</small>
          )}
        </span>
        {value != null && (
          <span
            className={cn(
              'text-right font-semibold whitespace-nowrap',
              done && 'text-muted-foreground line-through',
              valueClass,
            )}
          >
            {value}
          </span>
        )}
      </button>
      {trailing}
    </div>
  )
}

export function Muted({ children }: { children: ReactNode }) {
  return <p className="mx-0.5 my-1 text-[13px] text-muted-foreground">{children}</p>
}

export function GroupLabel({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex justify-between px-0.5 pt-3.5 pb-0.5 text-[13px] font-semibold text-muted-foreground">
      <span>{label}</span>
      {value && <span>{value}</span>}
    </div>
  )
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-3">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <b className="block text-[clamp(16px,4.6vw,19px)] font-semibold whitespace-nowrap">{value}</b>
    </div>
  )
}
