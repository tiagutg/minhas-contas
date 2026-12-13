/** Formulário aberto pelo link `#abastecer`: quem abastece preenche e manda pelo WhatsApp. */
import { useState } from 'react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { AmountField, Field, Segmented, TextInput } from '@/features/forms/fields'
import { inputClass } from '@/features/forms/input-class'
import { parseAmount, parseKm } from '@/domain/format'
import { isIsoDate, ymd } from '@/domain/months'
import { newId, refuelMessage, USE_LABEL } from '@/domain/share'
import type { FuelUse } from '@/domain/types'

const USES = (['trabalho', 'lazer', 'uber'] as const).map((use): [FuelUse, string] => [
  use,
  USE_LABEL[use],
])

function RefuelLinkForm({ onNew }: { onNew: () => void }) {
  const [id] = useState(newId)
  const [amount, setAmount] = useState('')
  const [use, setUse] = useState<FuelUse>('trabalho')
  const [liters, setLiters] = useState('')
  const [km, setKm] = useState('')
  const [date, setDate] = useState(() => ymd(new Date()))
  const [error, setError] = useState('')
  const [copy, setCopy] = useState('Copiar mensagem')

  const message = () => {
    const a = parseAmount(amount)
    const l = liters.trim() ? parseAmount(liters) : 0
    const problem = !(a > 0)
      ? 'Digite o valor.'
      : !isIsoDate(date)
        ? 'Escolha a data.'
        : !(l >= 0)
          ? 'Litros inválido.'
          : ''
    setError(problem)
    return problem ? null : refuelMessage({ i: id, a, u: use, l, k: parseKm(km), d: date })
  }
  const send = () => {
    const text = message()
    if (text) location.href = `https://wa.me/?text=${encodeURIComponent(text)}`
  }
  const copyText = async () => {
    const text = message()
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopy('Copiado. Agora cole no WhatsApp')
    } catch {
      setCopy('Não deu para copiar')
    }
  }

  return (
    <form
      noValidate
      className="mx-auto flex min-h-full max-w-[480px] flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
    >
      <Logo className="mx-auto mt-2 mb-[18px] size-[72px]" />
      <h1 className="mb-2 text-center text-[clamp(26px,7vw,32px)] leading-tight font-bold tracking-tight">
        Abastecimento do carro
      </h1>
      <p className="mb-[22px] text-center text-base text-muted-foreground">
        Preencha e envie pelo WhatsApp. O lançamento entra direto no app.
      </p>
      <AmountField value={amount} onChange={setAmount} />
      <Segmented label="Para que" value={use} onChange={setUse} options={USES} />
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
      <Field label="Data">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputClass}
        />
      </Field>
      <p role="alert" className="min-h-[1em] text-sm text-destructive">
        {error}
      </p>
      <div className="flex-1" />
      <div className="mt-6 grid gap-2.5">
        <Button type="submit" className="h-[52px] text-base">
          Enviar pelo WhatsApp
        </Button>
        <Button type="button" variant="outline" className="h-[52px] text-base" onClick={copyText}>
          {copy}
        </Button>
        <Button type="button" variant="ghost" className="h-[52px] text-base" onClick={onNew}>
          Novo abastecimento
        </Button>
      </div>
    </form>
  )
}

export function RefuelPage() {
  const [form, setForm] = useState(0)
  return (
    <div className="min-h-dvh px-5 pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]">
      <RefuelLinkForm key={form} onNew={() => setForm(form + 1)} />
    </div>
  )
}
