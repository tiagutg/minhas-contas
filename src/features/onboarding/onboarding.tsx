import { useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { useApp } from '@/features/app-context'
import { Avatar } from '@/features/common/ui'
import { inputClass } from '@/features/forms/input-class'
import { activeBills, amt, salAt } from '@/domain/bills'
import { addInitialBills, setInitialSalary } from '@/domain/edits'
import { toInput } from '@/domain/format'
import { monthOf } from '@/domain/months'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

const SUGGESTIONS = [
  'Aluguel',
  'Internet',
  'Celular',
  'Academia',
  'Streaming',
  'Música',
  'Luz',
  'Água',
  'Faculdade',
  'Gasolina',
  'Cartão',
]

interface RowInput {
  key: number
  name: string
  amount: string
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-2 text-[clamp(26px,7vw,32px)] leading-tight font-bold tracking-tight text-balance">
      {children}
    </h2>
  )
}

const Lead = ({ children }: { children: ReactNode }) => (
  <p className="mb-[22px] text-base text-muted-foreground">{children}</p>
)

const Foot = ({ children }: { children: ReactNode }) => (
  <>
    <div className="flex-1" />
    <div className="mt-6 grid gap-2.5">{children}</div>
  </>
)

const Big = (props: React.ComponentProps<typeof Button>) => (
  <Button className="h-[52px] text-base" {...props} />
)

export function Onboarding() {
  const { setTouring, setMonth, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const update = useAppStore((s) => s.update)
  const k = monthOf(new Date())
  const nextKey = useRef(2)

  const [step, setStep] = useState(0)
  const [salary, setSalary] = useState(() => (salAt(data, k) ? toInput(salAt(data, k)) : ''))
  const [rows, setRows] = useState<RowInput[]>([])
  const [error, setError] = useState('')

  const existing = activeBills(data, k)
  const blank = (name = ''): RowInput => ({ key: nextKey.current++, name, amount: '' })

  const next = () => {
    if (step === 1) {
      update(setInitialSalary(salary))
      setRows(existing.length ? [] : [blank(), blank()])
    }
    if (step === 2) {
      const result = addInitialBills(k, rows)
      if ('error' in result) return setError(result.error)
      update(result.apply)
    }
    setError('')
    setStep(step + 1)
  }
  const finish = (restore = false) => {
    update((d) => void (d.onboarded = true))
    setTouring(false)
    setMonth(k)
    if (restore) openSheet({ type: 'backup' })
  }
  const suggest = (name: string) =>
    setRows((current) => {
      const empty = current.findIndex((r) => !r.name.trim())
      return empty < 0
        ? [...current, blank(name)]
        : current.map((r, i) => (i === empty ? { ...r, name } : r))
    })
  const setRow = (key: number, patch: Partial<RowInput>) =>
    setRows((current) => current.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const back = (
    <Big variant="ghost" onClick={() => setStep(step - 1)}>
      Voltar
    </Big>
  )
  const used = new Set(rows.map((r) => r.name))

  return (
    <div
      role="region"
      aria-label="Boas-vindas"
      className="fixed inset-0 z-40 overflow-auto bg-background px-5 pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex min-h-full max-w-[480px] flex-col">
        <div className="mb-6 flex justify-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <i
              key={i}
              className={cn('h-2 w-2 rounded-full bg-border', i === step && 'w-[22px] bg-primary')}
            />
          ))}
        </div>

        {step === 0 && (
          <>
            <Logo className="mx-auto my-6 size-24 drop-shadow-[0_12px_24px_rgba(37,99,235,.35)]" />
            <div className="text-center">
              <Title>Bem-vindo ao Minhas Contas</Title>
              <Lead>
                Em um minuto você deixa o seu mês organizado e sabe quanto pode gastar por dia.
              </Lead>
            </div>
            <Foot>
              <Big onClick={next}>Começar</Big>
              <Big variant="ghost" onClick={() => finish(true)}>
                Já tenho um backup
              </Big>
            </Foot>
          </>
        )}

        {step === 1 && (
          <>
            <Title>Quanto você recebe por mês?</Title>
            <Lead>Pode ser o salário ou a média do que entra. Dá para mudar depois.</Lead>
            <label className="flex items-baseline justify-center gap-1.5 rounded-[18px] border bg-card py-4">
              <span className="text-[22px] font-semibold text-muted-foreground">R$</span>
              <input
                aria-label="Salário"
                inputMode="decimal"
                placeholder="0,00"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-[7ch] bg-transparent text-center text-[44px] font-bold outline-none"
              />
            </label>
            <Foot>
              <Big onClick={next}>Continuar</Big>
              {back}
            </Foot>
          </>
        )}

        {step === 2 && (
          <>
            <Title>Quais contas você paga todo mês?</Title>
            <Lead>Toque nas sugestões ou escreva. Depois você pode marcar parcelas e limites.</Lead>
            <div className="mb-4 flex flex-wrap gap-2">
              {SUGGESTIONS.filter((s) => !used.has(s)).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => suggest(s)}
                  className="min-h-[38px] rounded-full border bg-card px-3.5 text-sm"
                >
                  + {s}
                </button>
              ))}
            </div>
            {existing.map((f) => (
              <div key={f.id} className="mb-2 grid grid-cols-[1.4fr_1fr_44px] gap-2">
                <input disabled aria-label="Nome da conta" value={f.name} className={inputClass} />
                <input
                  disabled
                  aria-label="Valor"
                  value={toInput(amt(data, f, k))}
                  className={inputClass}
                />
              </div>
            ))}
            {rows.map((r) => (
              <div
                key={r.key}
                className="mb-2 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_44px] gap-2"
              >
                <input
                  aria-label="Nome da conta"
                  placeholder="Nome"
                  value={r.name}
                  onChange={(e) => setRow(r.key, { name: e.target.value })}
                  className={inputClass}
                />
                <input
                  aria-label="Valor"
                  placeholder="Valor"
                  inputMode="decimal"
                  value={r.amount}
                  onChange={(e) => setRow(r.key, { amount: e.target.value })}
                  className={inputClass}
                />
                <button
                  type="button"
                  aria-label="Remover"
                  className="grid place-items-center text-muted-foreground"
                  onClick={() => setRows(rows.filter((x) => x.key !== r.key))}
                >
                  <X className="size-5" />
                </button>
              </div>
            ))}
            <Big
              variant="outline"
              className="mt-1 h-11 w-full"
              onClick={() => setRows([...rows, blank()])}
            >
              Adicionar outra
            </Big>
            <p role="alert" className="mt-2 min-h-[1em] text-sm text-destructive">
              {error}
            </p>
            <Foot>
              <Big onClick={next}>Continuar</Big>
              {back}
            </Foot>
          </>
        )}

        {step === 3 && (
          <>
            <Title>Tudo pronto</Title>
            <Lead>Três coisas para lembrar:</Lead>
            <div className="grid gap-3">
              {[
                [
                  'bag',
                  'Toque no + para lançar',
                  'Gasto, conta, renda extra ou meta, em poucos segundos.',
                ],
                [
                  'check',
                  'Marque as contas pagas',
                  'No Resumo, toque em Pagar. Atrasadas aparecem em vermelho.',
                ],
                [
                  'down',
                  'Faça backup às vezes',
                  'Seus dados ficam só neste aparelho. O backup fica no menu.',
                ],
              ].map(([icon, title, text]) => (
                <div
                  key={title}
                  className="flex items-center gap-3.5 rounded-2xl border bg-card p-3.5"
                >
                  <Avatar name={icon} />
                  <span>
                    <b className="block font-semibold">{title}</b>
                    <small className="text-sm text-muted-foreground">{text}</small>
                  </span>
                </div>
              ))}
            </div>
            <Foot>
              <Big onClick={() => finish()}>Ir para o app</Big>
            </Foot>
          </>
        )}
      </div>
    </div>
  )
}
