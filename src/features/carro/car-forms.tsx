import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/features/app-context'
import {
  AmountField,
  DateField,
  Field,
  MonthSelect,
  Note,
  Segmented,
  TextInput,
} from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import { inputClass } from '@/features/forms/input-class'
import type { SheetProps } from '@/features/sheet-types'
import {
  defaultDate,
  deleteCarLog,
  deleteTodo,
  deleteUber,
  pasteRefuels,
  saveCarSettings,
  saveMaintenance,
  saveRefuel,
  saveTodo,
  saveUber,
} from '@/domain/edits'
import { toInput } from '@/domain/format'
import { idx, keyOf } from '@/domain/months'
import type { FuelUse, Payer } from '@/domain/types'
import { useAppStore } from '@/store'

const partnerName = (partner?: string) => partner || 'Namorada'

export function RefuelForm({ spec, close }: SheetProps<'refuel'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const source = spec.month ?? k
  const [log] = useState(() => data.months[source]?.car.find((e) => e.id === spec.id))
  const [amount, setAmount] = useState(log ? toInput(log.amount) : '')
  const [who, setWho] = useState<Payer>(log?.who ?? 'eu')
  const [use, setUse] = useState<FuelUse>(log?.use ?? 'uber')
  const [useTouched, setUseTouched] = useState(false)
  const [liters, setLiters] = useState(log?.liters ? toInput(log.liters) : '')
  const [km, setKm] = useState(log?.km ? String(log.km) : '')
  const [date, setDate] = useState(log?.date ?? defaultDate(k))

  const changeWho = (next: Payer) => {
    setWho(next)
    // Quando é ela que paga, o mais comum é o trabalho dela.
    if (!useTouched) setUse(next === 'ela' ? 'trabalho' : 'uber')
  }

  return (
    <FormShell
      onClose={close}
      onSave={() => saveRefuel({ id: log?.id, month: source, amount, who, use, liters, km, date })}
      onDelete={log && (() => deleteCarLog(log.id, source, 'Abastecimento excluído'))}
    >
      <AmountField value={amount} onChange={setAmount} />
      <Segmented
        label="Quem pagou"
        value={who}
        onChange={changeWho}
        options={[
          ['eu', 'Você'],
          ['ela', partnerName(data.car?.partner)],
        ]}
      />
      <Segmented
        label="Para que"
        value={use}
        onChange={(next) => {
          setUse(next)
          setUseTouched(true)
        }}
        options={[
          ['trabalho', 'Trabalho dela'],
          ['uber', 'Uber'],
          ['lazer', 'Lazer'],
        ]}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Litros (opcional)">
          <TextInput
            inputMode="decimal"
            value={liters}
            onChange={(e) => setLiters(e.target.value)}
            placeholder="0,00"
          />
        </Field>
        <Field label="Km no painel (opcional)">
          <TextInput
            inputMode="numeric"
            value={km}
            onChange={(e) => setKm(e.target.value)}
            placeholder="Ex.: 72500"
          />
        </Field>
      </div>
      <DateField value={date} onChange={setDate} />
      <Note>Só o que você pagou desconta da sua sobra.</Note>
    </FormShell>
  )
}

export function MaintenanceForm({ spec, close }: SheetProps<'maintenance'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const source = spec.month ?? k
  const [log] = useState(() => data.months[source]?.car.find((e) => e.id === spec.id))
  const [todo] = useState(() => data.carTodo.find((t) => t.id === spec.todo))
  const initialAmount = log?.amount ?? todo?.est
  const [amount, setAmount] = useState(initialAmount ? toInput(initialAmount) : '')
  const [type, setType] = useState<'manut' | 'outro'>(log?.type === 'outro' ? 'outro' : 'manut')
  const [desc, setDesc] = useState(log?.desc ?? todo?.name ?? '')
  const [who, setWho] = useState<Payer>(log?.who ?? 'eu')
  const [km, setKm] = useState(log?.km ? String(log.km) : '')
  const [date, setDate] = useState(log?.date ?? defaultDate(k))

  const input = { id: log?.id, month: source, amount, type, desc, who, km, date, todo: todo?.id }

  return (
    <FormShell
      onClose={close}
      onSave={() => saveMaintenance(input)}
      onDelete={log && (() => deleteCarLog(log.id, source, 'Gasto do carro excluído'))}
    >
      <AmountField value={amount} onChange={setAmount} />
      <Segmented
        label="Tipo"
        value={type}
        onChange={setType}
        options={[
          ['manut', 'Manutenção'],
          ['outro', 'Outros (lavagem, multa...)'],
        ]}
      />
      <Field label="Descrição">
        <TextInput
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Ex.: Revisão, troca de óleo, pneus"
        />
      </Field>
      <Segmented
        label="Quem pagou"
        value={who}
        onChange={setWho}
        options={[
          ['eu', 'Você'],
          ['ela', partnerName(data.car?.partner)],
        ]}
      />
      <Field label="Km no painel (opcional)">
        <TextInput
          inputMode="numeric"
          value={km}
          onChange={(e) => setKm(e.target.value)}
          placeholder="Ex.: 72500"
        />
      </Field>
      <DateField value={date} onChange={setDate} />
    </FormShell>
  )
}

export function UberForm({ spec, close }: SheetProps<'uber'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const source = spec.month ?? k
  const [entry] = useState(() => data.months[source]?.uber.find((e) => e.id === spec.id))
  const [amount, setAmount] = useState(entry ? toInput(entry.amount) : '')
  const [km, setKm] = useState(entry?.km ? String(entry.km) : '')
  const [date, setDate] = useState(entry?.date ?? defaultDate(k))

  return (
    <FormShell
      onClose={close}
      onSave={() => saveUber({ id: entry?.id, month: source, amount, km, date })}
      onDelete={entry && (() => deleteUber(entry.id, source))}
    >
      <AmountField value={amount} onChange={setAmount} />
      <Field label="Km rodados (opcional)">
        <TextInput
          inputMode="numeric"
          value={km}
          onChange={(e) => setKm(e.target.value)}
          placeholder="Ex.: 120"
        />
      </Field>
      <DateField value={date} onChange={setDate} />
      <Note>
        Entra como renda do mês. É com ele que você paga a parcela, o seguro e a manutenção.
      </Note>
    </FormShell>
  )
}

const SUGGESTIONS = [
  'Freios',
  'Pneus',
  "Bomba d'água",
  'Coxins',
  'Troca de óleo',
  'Alinhamento',
  'Revisão',
]

export function TodoForm({ spec, close }: SheetProps<'todo'>) {
  const { openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const [todo] = useState(() => data.carTodo.find((t) => t.id === spec.id))
  const [name, setName] = useState(todo?.name ?? '')
  const [est, setEst] = useState(todo?.est ? toInput(todo.est) : '')

  return (
    <FormShell
      onClose={close}
      onSave={() => saveTodo({ id: todo?.id, name, est })}
      onDelete={todo && (() => deleteTodo(todo.id))}
    >
      <Field label="O que precisa fazer">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Trocar pneus"
          autoFocus={!todo}
        />
      </Field>
      {!todo && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setName(s)}
              className="min-h-[38px] rounded-full border bg-card px-3.5 text-sm"
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <Field label="Valor previsto (R$, opcional)">
        <TextInput
          inputMode="decimal"
          value={est}
          onChange={(e) => setEst(e.target.value)}
          placeholder="0,00"
        />
      </Field>
      {todo && (
        <Button
          type="button"
          className="mb-2 h-11 w-full"
          onClick={() => openSheet({ type: 'maintenance', todo: todo.id })}
        >
          Já fiz, lançar o gasto
        </Button>
      )}
    </FormShell>
  )
}

export function CarSettingsForm({ close }: Pick<SheetProps<'carSettings'>, 'close'>) {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const [first] = useState(!data.car)
  const [name, setName] = useState(data.car?.name ?? '')
  const [partner, setPartner] = useState(data.car?.partner ?? '')
  const [payment, setPayment] = useState('')
  const [paymentDay, setPaymentDay] = useState('')
  const [paymentStart, setPaymentStart] = useState(keyOf(idx(k) + 1))
  const [paymentTotal, setPaymentTotal] = useState('')
  const [insurance, setInsurance] = useState('')
  const [insuranceDay, setInsuranceDay] = useState('')

  const input = {
    name,
    partner,
    payment,
    paymentDay,
    paymentStart,
    paymentTotal,
    insurance,
    insuranceDay,
  }
  const number = (value: string, set: (v: string) => void, placeholder: string) => (
    <TextInput
      inputMode="decimal"
      value={value}
      onChange={(e) => set(e.target.value)}
      placeholder={placeholder}
    />
  )

  return (
    <FormShell onClose={close} onSave={() => saveCarSettings(data, k, input)}>
      <Field label="Carro">
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Onix Plus 2021"
          autoFocus={first}
        />
      </Field>
      <Field label="Quem mais usa o carro">
        <TextInput
          value={partner}
          onChange={(e) => setPartner(e.target.value)}
          placeholder="Ex.: o nome da sua namorada"
        />
      </Field>
      {first ? (
        <>
          <p className="mt-[18px] mb-1.5 text-sm font-semibold">Financiamento (opcional)</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Valor da parcela">{number(payment, setPayment, '0,00')}</Field>
            <Field label="Dia do vencimento">{number(paymentDay, setPaymentDay, 'Ex.: 10')}</Field>
            <Field label="Mês da 1ª parcela">
              <MonthSelect value={paymentStart} around={k} onChange={setPaymentStart} />
            </Field>
            <Field label="Total de parcelas">
              {number(paymentTotal, setPaymentTotal, 'Ex.: 48')}
            </Field>
          </div>
          <p className="mt-1 mb-1.5 text-sm font-semibold">Seguro (opcional)</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Valor por mês">{number(insurance, setInsurance, '0,00')}</Field>
            <Field label="Dia do seguro">{number(insuranceDay, setInsuranceDay, 'Ex.: 15')}</Field>
          </div>
        </>
      ) : (
        <Note>A parcela e o seguro ficam em Contas do carro, na aba Carro.</Note>
      )}
    </FormShell>
  )
}

export function PasteForm({ close }: Pick<SheetProps<'paste'>, 'close'>) {
  const data = useAppStore((s) => s.data)
  const [text, setText] = useState('')
  const [clipboardFailed, setClipboardFailed] = useState(false)

  const paste = async () => {
    try {
      setText(await navigator.clipboard.readText())
    } catch {
      setClipboardFailed(true)
    }
  }

  return (
    <FormShell onClose={close} onSave={() => pasteRefuels(data, text)} saveLabel="Lançar">
      <Note>
        Copie a mensagem que {partnerName(data.car?.partner)} mandou no WhatsApp e cole aqui. Pode
        colar várias de uma vez.
      </Note>
      <Button type="button" variant="outline" className="mb-3 h-11 w-full" onClick={paste}>
        {clipboardFailed ? 'Cole no campo abaixo' : 'Colar da área de transferência'}
      </Button>
      <Field label="Mensagem">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Cole aqui"
          className={`${inputClass} min-h-[90px] font-mono text-[13px]`}
        />
      </Field>
    </FormShell>
  )
}
