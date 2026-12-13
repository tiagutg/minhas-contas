import { useState } from 'react'
import { useApp } from '@/features/app-context'
import { AmountField, Field, Note, Segmented, TextInput } from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import type { SheetProps } from '@/features/sheet-types'
import { salAt } from '@/domain/bills'
import { deleteExtra, saveExtra, saveSalary } from '@/domain/edits'
import { toInput } from '@/domain/format'
import { monthLong, short } from '@/domain/months'
import { useAppStore } from '@/store'

export function SalaryForm({ close }: Pick<SheetProps<'salary'>, 'close'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const [amount, setAmount] = useState(() => (salAt(data, k) ? toInput(salAt(data, k)) : ''))
  const [scope, setScope] = useState<'all' | 'one'>('all')

  return (
    <FormShell onClose={close} onSave={() => saveSalary(k, amount, scope === 'one')}>
      <AmountField value={amount} onChange={setAmount} label="Salário" />
      <Segmented
        label="Vale para"
        value={scope}
        onChange={setScope}
        options={[
          ['all', `A partir de ${short(k)}`],
          ['one', 'Só este mês'],
        ]}
      />
      <Note>Os meses anteriores não mudam.</Note>
    </FormShell>
  )
}

export function ExtraForm({ spec, close }: SheetProps<'extra'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const [extra] = useState(() => data.months[k]?.extras.find((e) => e.id === spec.id))
  const [amount, setAmount] = useState(extra ? toInput(extra.amount) : '')
  const [desc, setDesc] = useState(extra?.desc ?? '')

  return (
    <FormShell
      onClose={close}
      onSave={() => saveExtra(k, { id: extra?.id, desc, amount })}
      onDelete={extra && (() => deleteExtra(extra.id, k))}
    >
      <AmountField value={amount} onChange={setAmount} />
      <Field label="De onde veio">
        <TextInput
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Ex.: Freela, venda, presente"
        />
      </Field>
      <Note>Entra no mês de {monthLong(k)}.</Note>
    </FormShell>
  )
}
