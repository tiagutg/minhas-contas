/** Campos usados pelos formulários. */
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { idx, keyOf, short, ymd } from '@/domain/months'
import type { IsoDate, MonthKey } from '@/domain/types'
import { cn } from '@/lib/utils'
import { inputClass } from './input-class'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mb-3.5 block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  )
}

export function TextInput({ className, ...props }: ComponentProps<'input'>) {
  return <input autoComplete="off" className={cn(inputClass, className)} {...props} />
}

/** Valor grande no topo do formulário. */
export function AmountField({
  value,
  onChange,
  label = 'Valor',
}: {
  value: string
  onChange: (value: string) => void
  label?: string
}) {
  return (
    <label className="mb-4 flex items-baseline justify-center gap-1.5 border-b pt-2.5 pb-4">
      <span className="text-[22px] font-semibold text-muted-foreground">R$</span>
      <input
        aria-label={label}
        inputMode="decimal"
        placeholder="0,00"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[7ch] bg-transparent text-center text-[44px] font-bold tracking-tight outline-none placeholder:text-border"
      />
    </label>
  )
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="mb-3.5">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <div
        className="grid gap-1 rounded-xl bg-muted p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(id)}
            className={cn(
              'min-h-[42px] rounded-[9px] px-1 text-[13px] font-medium text-muted-foreground',
              value === id && 'bg-card text-foreground shadow-sm',
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

export function DateField({ value, onChange }: { value: IsoDate; onChange: (d: IsoDate) => void }) {
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  const shortcuts = [
    ['Hoje', ymd(today)],
    ['Ontem', ymd(yesterday)],
  ]
  return (
    <div className="mb-3.5">
      <span className="mb-1.5 block text-sm font-medium">Data</span>
      <div className="flex items-center gap-2">
        {shortcuts.map(([label, date]) => (
          <Button
            key={label}
            type="button"
            variant="outline"
            aria-pressed={value === date}
            className={cn('h-11 shrink-0', value === date && 'border-primary text-primary')}
            onClick={() => onChange(date)}
          >
            {label}
          </Button>
        ))}
        <input
          type="date"
          aria-label="Data"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputClass, 'min-w-0 flex-1')}
        />
      </div>
    </div>
  )
}

/** Meses de cinco anos atrás até dois anos à frente de `around`. */
export function MonthSelect({
  value,
  around,
  onChange,
}: {
  value: MonthKey
  around: MonthKey
  onChange: (value: MonthKey) => void
}) {
  const options = Array.from({ length: 85 }, (_, i) => keyOf(idx(around) + 24 - i))
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {options.map((k) => (
        <option key={k} value={k}>
          {short(k)}
        </option>
      ))}
    </select>
  )
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}) {
  return (
    <label className="mb-3.5 flex items-center gap-2.5 text-[15px]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-[var(--primary)]"
      />
      <span>{children}</span>
    </label>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-[13px] text-muted-foreground">{children}</p>
}
