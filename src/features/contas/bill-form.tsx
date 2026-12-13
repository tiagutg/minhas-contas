import { useState } from 'react'
import { useApp } from '@/features/app-context'
import { Avatar } from '@/features/common/ui'
import { AmountField, Checkbox, Field, MonthSelect, Note, TextInput } from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import { inputClass } from '@/features/forms/input-class'
import type { SheetProps } from '@/features/sheet-types'
import { amt, atHist } from '@/domain/bills'
import { BILL_ICONS } from '@/domain/categories'
import { deleteBill, payVariable, saveBill } from '@/domain/edits'
import { brl, toInput } from '@/domain/format'
import { capitalize, idx, keyOf, monthLong, short } from '@/domain/months'
import type { BillKind } from '@/domain/types'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

const KINDS: [BillKind, string, string][] = [
  ['fixa', 'Conta fixa', 'Todo mês, como aluguel, streaming ou luz.'],
  ['parcela', 'Parcelada', 'Tem data para acabar, como um financiamento.'],
  ['anual', 'Anual', 'Uma vez por ano, como IPVA ou licenciamento.'],
  ['limite', 'Limite de gasto', 'Um teto para algo que varia, como gasolina.'],
]

const AMOUNT_LABEL: Record<BillKind, string> = {
  fixa: 'Valor mensal (R$)',
  parcela: 'Valor da parcela (R$)',
  anual: 'Valor (R$)',
  limite: 'Quanto pode gastar no mês (R$)',
}

export function BillForm({ spec, close }: SheetProps<'bill'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const [bill] = useState(() => data.fixed.find((f) => f.id === spec.id))
  const [name, setName] = useState(bill?.name ?? '')
  const [kind, setKind] = useState<BillKind>(bill?.kind ?? 'fixa')
  const [amount, setAmount] = useState(bill ? toInput(amt(data, bill, k)) : '')
  const [due, setDue] = useState(bill?.due ?? '')
  const [icon, setIcon] = useState(bill?.icon ?? (spec.car ? 'car' : ''))
  const [car, setCar] = useState(bill?.car ?? !!spec.car)
  const [vari, setVari] = useState(!!bill?.vari)
  const [annualMonth, setAnnualMonth] = useState(bill?.month || +k.slice(5, 7))
  const [start, setStart] = useState(
    bill?.kind === 'parcela' && bill.start ? bill.start : keyOf(idx(k) + 1),
  )
  const [total, setTotal] = useState(bill?.kind === 'parcela' ? String(bill.total) : '')

  const input = {
    id: bill?.id,
    name,
    kind,
    amount,
    due,
    icon,
    car,
    vari,
    annualMonth,
    start,
    total,
  }

  return (
    <FormShell
      onClose={close}
      onSave={() => saveBill(k, input)}
      onDelete={bill && (() => deleteBill(data, k, bill.id))}
    >
      <Field label="Nome">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Internet"
          autoFocus={!bill}
        />
      </Field>

      <div role="group" aria-label="Tipo" className="mb-3.5 grid gap-2">
        <span className="text-sm font-medium">Tipo</span>
        {KINDS.map(([id, title, hint]) => (
          <button
            key={id}
            type="button"
            aria-pressed={kind === id}
            onClick={() => setKind(id)}
            className={cn(
              'rounded-[14px] border-2 bg-card px-3 py-2.5 text-left',
              kind === id && 'border-primary bg-primary/5',
            )}
          >
            <b className="block text-[15px] font-semibold">{title}</b>
            <small className="text-[13px] text-muted-foreground">{hint}</small>
          </button>
        ))}
      </div>

      <Field label={AMOUNT_LABEL[kind]}>
        <TextInput
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0,00"
        />
      </Field>

      {kind === 'parcela' && (
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Mês da 1ª parcela">
            <MonthSelect value={start} around={k} onChange={setStart} />
          </Field>
          <Field label="Total de parcelas">
            <TextInput
              inputMode="numeric"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              placeholder="Ex.: 12"
            />
          </Field>
        </div>
      )}
      {kind === 'fixa' && (
        <Checkbox checked={vari} onChange={setVari}>
          Valor muda todo mês (luz, água)
          <br />
          <small className="text-muted-foreground">
            Use uma média. Na hora de pagar, o app pergunta o valor certo.
          </small>
        </Checkbox>
      )}
      {kind === 'anual' && (
        <Field label="Mês do pagamento">
          <select
            value={annualMonth}
            onChange={(e) => setAnnualMonth(+e.target.value)}
            className={inputClass}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {capitalize(monthLong(`2026-${String(i + 1).padStart(2, '0')}`))}
              </option>
            ))}
          </select>
        </Field>
      )}
      {kind !== 'limite' ? (
        <Field label="Dia do vencimento (opcional)">
          <TextInput
            inputMode="numeric"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            placeholder="Ex.: 10"
          />
        </Field>
      ) : (
        <Note>Depois, ao lançar um gasto, escolha a categoria com o nome deste limite.</Note>
      )}
      <Checkbox checked={car} onChange={setCar}>
        Conta do carro
      </Checkbox>

      <details className="mb-3">
        <summary className="flex min-h-9 cursor-pointer items-center text-sm font-medium text-primary">
          Trocar ícone
        </summary>
        <div className="my-1.5 flex flex-wrap gap-1">
          {['', ...BILL_ICONS].map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={icon === id}
              aria-label={id || 'Automático'}
              onClick={() => setIcon(id)}
              className={cn(
                'grid min-h-12 min-w-12 place-items-center rounded-[14px] border-2 border-transparent',
                icon === id && 'border-primary',
              )}
            >
              {id ? (
                <Avatar name={id} />
              ) : (
                <span className="text-xs font-semibold text-muted-foreground">Auto</span>
              )}
            </button>
          ))}
        </div>
      </details>

      <Note>
        {bill
          ? `Mudanças de valor valem a partir de ${short(k)}. Os meses anteriores não mudam.`
          : `A conta entra a partir de ${short(k)}.`}
      </Note>
    </FormShell>
  )
}

export function PayVariableForm({ spec, close }: SheetProps<'payVariable'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const bill = data.fixed.find((f) => f.id === spec.id)
  const [amount, setAmount] = useState(() => (bill ? toInput(amt(data, bill, k)) : ''))
  if (!bill) return null

  return (
    <FormShell
      onClose={close}
      onSave={() => payVariable(data, k, bill.id, amount)}
      saveLabel="Marcar como paga"
    >
      <AmountField value={amount} onChange={setAmount} />
      <Note>
        Valor médio: {brl(atHist(bill.hist, k))}. O valor que você digitar vale só para{' '}
        {monthLong(k)}.
      </Note>
    </FormShell>
  )
}
