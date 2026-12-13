import { useState } from 'react'
import { useApp } from '@/features/app-context'
import { Avatar } from '@/features/common/ui'
import { AmountField, DateField, Field, TextInput } from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import type { SheetProps } from '@/features/sheet-types'
import { activeBills, categoryName } from '@/domain/bills'
import { billIcon, CATEGORIES, categoryIcon } from '@/domain/categories'
import { defaultDate, deleteExpense, saveExpense } from '@/domain/edits'
import { toInput } from '@/domain/format'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

export function ExpenseForm({ spec, close }: SheetProps<'expense'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const source = spec.month ?? k
  const [expense] = useState(() => data.months[source]?.vars.find((v) => v.id === spec.id))
  const [amount, setAmount] = useState(expense ? toInput(expense.amount) : '')
  const [cat, setCat] = useState(expense?.cat ?? 'Alimentação')
  const [desc, setDesc] = useState(expense?.desc ?? '')
  const [date, setDate] = useState(expense?.date ?? defaultDate(k))

  // Primeiro os limites do mês, depois as categorias fixas.
  const options: [string, string, string][] = [
    ...activeBills(data, k)
      .filter((f) => f.kind === 'limite')
      .map((f): [string, string, string] => [`lim:${f.id}`, f.name, billIcon(f)]),
    ...CATEGORIES.map(([name, icon]): [string, string, string] => [name, name, icon]),
  ]
  if (expense && !options.some(([id]) => id === expense.cat))
    options.push([expense.cat, categoryName(data, expense.cat), categoryIcon(data, expense.cat)])

  return (
    <FormShell
      onClose={close}
      saveLabel="Salvar gasto"
      onSave={() => saveExpense(data, { id: expense?.id, month: source, amount, cat, desc, date })}
      onDelete={expense && (() => deleteExpense(expense.id, source))}
    >
      <AmountField value={amount} onChange={setAmount} />
      <div role="group" aria-label="Categoria" className="mb-3.5">
        <span className="mb-1.5 block text-sm font-medium">Categoria</span>
        <div className="grid grid-cols-4 gap-2">
          {options.map(([id, label, icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={cat === id}
              onClick={() => setCat(id)}
              className={cn(
                'flex min-h-[76px] flex-col items-center gap-[5px] rounded-[14px] border-2 border-transparent bg-muted px-0.5 py-2.5 text-xs font-medium',
                cat === id && 'border-primary bg-primary/10',
              )}
            >
              <Avatar name={icon} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <Field label="Descrição (opcional)">
        <TextInput
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Ex.: Lanche no shopping"
        />
      </Field>
      <DateField value={date} onChange={setDate} />
    </FormShell>
  )
}
