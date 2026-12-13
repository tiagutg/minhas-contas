import { useState } from 'react'
import { useApp } from '@/features/app-context'
import { Avatar } from '@/features/common/ui'
import { AmountField, Field, Note, TextInput } from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import { inputClass } from '@/features/forms/input-class'
import type { SheetProps } from '@/features/sheet-types'
import { goalSaved } from '@/domain/bills'
import { GOAL_ICONS } from '@/domain/categories'
import { deleteGoal, deposit, saveGoal } from '@/domain/edits'
import { brl, toInput } from '@/domain/format'
import { monthLong } from '@/domain/months'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

export function GoalForm({ spec, close }: SheetProps<'goal'>) {
  const data = useAppStore((s) => s.data)
  const [goal] = useState(() => data.goals.find((g) => g.id === spec.id))
  const [name, setName] = useState(goal?.name ?? '')
  const [target, setTarget] = useState(goal ? toInput(goal.target) : '')
  const [icon, setIcon] = useState(goal?.icon ?? 'target')

  return (
    <FormShell
      onClose={close}
      onSave={() => saveGoal({ id: goal?.id, name, target, icon })}
      onDelete={goal && (() => deleteGoal(goal.id))}
    >
      <Field label="Nome da meta">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Reserva, viagem, celular novo"
          autoFocus={!goal}
        />
      </Field>
      <Field label="Quanto você quer juntar (R$)">
        <TextInput
          inputMode="decimal"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="0,00"
        />
      </Field>
      <div role="group" aria-label="Ícone" className="mb-3.5">
        <span className="mb-1.5 block text-sm font-medium">Ícone</span>
        <div className="flex flex-wrap gap-1">
          {GOAL_ICONS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={icon === id}
              aria-label={id}
              onClick={() => setIcon(id)}
              className={cn(
                'grid min-h-12 min-w-12 place-items-center rounded-[14px] border-2 border-transparent',
                icon === id && 'border-primary',
              )}
            >
              <Avatar name={id} />
            </button>
          ))}
        </div>
      </div>
      <Note>
        {goal
          ? `Já guardado: ${brl(goalSaved(goal))}. Excluir a meta devolve esse valor para a sobra dos meses em que foi guardado.`
          : 'Depois, toque em Guardar sempre que separar dinheiro para ela.'}
      </Note>
    </FormShell>
  )
}

export function DepositForm({ spec, close }: SheetProps<'deposit'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const first = data.goals.find((g) => g.id === spec.id) ?? data.goals[0]
  const [goalId, setGoalId] = useState(first?.id ?? '')
  const [amount, setAmount] = useState('')
  const withdraw = !!spec.withdraw
  const goal = data.goals.find((g) => g.id === goalId)
  if (!goal) return <Note>Crie uma meta antes de guardar dinheiro.</Note>

  return (
    <FormShell
      onClose={close}
      onSave={() => deposit(data, k, { goal: goal.id, amount, withdraw })}
      saveLabel={withdraw ? 'Retirar' : 'Guardar'}
    >
      <AmountField value={amount} onChange={setAmount} />
      {data.goals.length > 1 ? (
        <Field label="Meta">
          <select value={goalId} onChange={(e) => setGoalId(e.target.value)} className={inputClass}>
            {data.goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <Note>
          {goal.name} · {brl(goalSaved(goal))} guardados
        </Note>
      )}
      <Note>
        {withdraw
          ? `O valor retirado volta para a sobra de ${monthLong(k)}.`
          : `O valor guardado sai da sobra de ${monthLong(k)}.`}
      </Note>
    </FormShell>
  )
}
