import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/features/app-context'
import { BillRow, LimitRow } from '@/features/bills/bill-rows'
import { iconOf } from '@/features/common/icons'
import {
  Avatar,
  BarRow,
  Card,
  CardHeader,
  EmptyState,
  LinkButton,
  Muted,
  ProgressBar,
  Row,
  SmallButton,
  Stat,
} from '@/features/common/ui'
import {
  amt,
  calc,
  categoryName,
  dailyBudget,
  daysSince,
  forecast,
  goalSaved,
  installmentNumber,
  leftHistory,
  needsBackup,
  unpaidBills,
  type ForecastRow,
  type MonthTotals,
} from '@/domain/bills'
import { carCalc, coverage } from '@/domain/car'
import { billIcon, categoryIcon } from '@/domain/categories'
import { brl } from '@/domain/format'
import { capitalize, idx, keyOf, monthLong, short } from '@/domain/months'
import type { MonthKey } from '@/domain/types'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

const signed = (n: number) => `${n < 0 ? '-' : ''}${brl(Math.abs(n))}`

function BackupReminder() {
  const { openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const update = useAppStore((s) => s.update)
  if (!needsBackup(data)) return null
  const last = data.lastBackup

  return (
    <Card className="border-amber-500/50">
      <div className="flex items-center gap-3">
        <Avatar name="down" className="text-amber-500" />
        <div className="flex-1">
          <b className="font-semibold">Hora de fazer backup</b>
          <div className="text-[13px] text-muted-foreground">
            {last
              ? `Último backup há ${daysSince(last)} dias.`
              : 'Você ainda não fez nenhum backup.'}{' '}
            Os dados ficam só neste aparelho.
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Button
          variant="outline"
          className="h-11"
          onClick={() => update((d) => void (d.bkSnooze = Date.now() + 3 * 864e5))}
        >
          Depois
        </Button>
        <Button className="h-11" onClick={() => openSheet({ type: 'backup' })}>
          Fazer backup
        </Button>
      </div>
    </Card>
  )
}

function budgetText(totals: MonthTotals, k: MonthKey) {
  const budget = dailyBudget(totals, k)
  switch (budget.type) {
    case 'no-income':
      return 'Defina seu salário para ver quanto sobra'
    case 'over':
      return 'Seus gastos passam do que entra neste mês'
    case 'current':
      return `Dá para gastar ${brl(budget.perDay)} por dia até o fim do mês`
    case 'future':
      return `Cerca de ${brl(budget.perDay)} por dia neste mês`
    default:
      return 'Mês encerrado'
  }
}

function Hero({ totals }: { totals: MonthTotals }) {
  const { month: k, openSheet } = useApp()
  const { fixedTotal, limitTotal, otherTotal, saved, carMine, income, left, extras, uber } = totals
  const base = Math.max(income, fixedTotal + limitTotal + otherTotal + saved + carMine) || 1
  const bar = [
    ['#fff', fixedTotal],
    ['#fbbf24', limitTotal + otherTotal + carMine],
    ['#5eead4', saved],
  ] as const
  const legend = [
    ['Contas', '#fff'],
    ['Gastos', '#fbbf24'],
    ['Metas', '#5eead4'],
    ['Livre', 'rgba(255,255,255,.3)'],
  ]
  const from = uber && extras ? 'Uber e extras' : uber ? 'Uber' : 'extras'

  return (
    <div
      className={cn(
        'relative mt-3.5 overflow-hidden rounded-2xl p-[18px] text-white',
        left < 0
          ? 'bg-[linear-gradient(140deg,#fb7185_0%,#e11d48_50%,#9f1239_100%)] shadow-[0_12px_30px_-12px_rgba(225,29,72,.6)]'
          : 'bg-[linear-gradient(140deg,#3b82f6_0%,#2563eb_45%,#1e40af_100%)] shadow-[0_12px_30px_-12px_rgba(37,99,235,.6)]',
      )}
    >
      <div className="text-sm text-white/85">
        {left < 0 ? 'Faltam em ' : 'Sobra em '}
        {monthLong(k)}
      </div>
      <div
        data-testid="sobra"
        className="mt-1 mb-2.5 text-[clamp(38px,11vw,50px)] leading-[1.1] font-bold tracking-tight whitespace-nowrap"
      >
        {brl(Math.abs(left))}
      </div>
      <div className="inline-block rounded-[10px] bg-white/15 px-3 py-[7px] text-sm font-medium">
        {budgetText(totals, k)}
      </div>
      <div className="mt-[18px] mb-2.5 flex h-3 overflow-hidden rounded-full bg-white/20">
        {bar.map(([color, value]) => (
          <i
            key={color}
            className="block h-full transition-[width] duration-500"
            style={{ width: `${(value / base) * 100}%`, background: color }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px] text-white/90">
        {legend.map(([label, color]) => (
          <span key={label} className="flex items-center gap-1.5">
            <i className="size-[9px] rounded-[3px]" style={{ background: color }} />
            {label}
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-3.5 text-sm">
        <span>
          Entra <b>{brl(income)}</b>
          {extras + uber > 0 && (
            <span className="opacity-80">
              {' '}
              (com {brl(extras + uber)} de {from})
            </span>
          )}
        </span>
        <SmallButton
          variant="ghost"
          className="bg-white/15 text-white hover:bg-white/25 hover:text-white"
          onClick={() => openSheet({ type: 'salary' })}
        >
          Editar salário
        </SmallButton>
      </div>
    </div>
  )
}

function Upcoming({ totals }: { totals: MonthTotals }) {
  const { month: k, openSheet, goTab } = useApp()
  const data = useAppStore((s) => s.data)
  const bills = totals.items.filter((f) => f.kind !== 'limite')
  const unpaid = unpaidBills(data, k)

  return (
    <Card>
      <CardHeader title="Próximas contas">
        <LinkButton onClick={() => goTab('contas')}>Ver todas</LinkButton>
      </CardHeader>
      {!bills.length ? (
        <EmptyState
          icon="cal"
          title="Nenhuma conta ainda"
          action={{ label: 'Adicionar conta', onClick: () => openSheet({ type: 'bill' }) }}
        >
          Cadastre o que você paga todo mês, como aluguel, internet e assinaturas.
        </EmptyState>
      ) : unpaid.length ? (
        <>
          {unpaid.slice(0, 5).map((f) => (
            <BillRow key={f.id} bill={f} totals={totals} pay />
          ))}
          {unpaid.length > 5 && <Muted>e mais {unpaid.length - 5} na aba Contas</Muted>}
        </>
      ) : (
        <EmptyState icon="check" title="Tudo pago neste mês">
          {bills.length} {bills.length === 1 ? 'conta paga' : 'contas pagas'}, total de{' '}
          {brl(totals.fixedTotal)}.
        </EmptyState>
      )}
    </Card>
  )
}

function CarSummary() {
  const { month: k, goTab } = useApp()
  const data = useAppStore((s) => s.data)
  if (!data.car) return null
  const car = carCalc(data, k)
  const percent = Math.round(coverage(car.uber, car.covered) * 100)

  return (
    <Card>
      <CardHeader title="Carro">
        <LinkButton onClick={() => goTab('carro')}>Ver carro</LinkButton>
      </CardHeader>
      <div className="flex justify-between gap-2.5 text-sm">
        <span>O Uber cobriu</span>
        <b>{percent}% dos custos</b>
      </div>
      <ProgressBar value={percent / 100} color="#f59e0b" />
      <div className="flex justify-between gap-2.5 text-[13px] text-muted-foreground">
        <span>Seus gastos com o carro no mês</span>
        <span>{brl(car.totals.carMine + car.billsTotal)}</span>
      </div>
    </Card>
  )
}

const CHANGE_WORDS = { starts: 'começa', last: 'última parcela de', ended: 'sem' }

const changeText = (row: ForecastRow) =>
  row.changes
    .map((c) =>
      c.type === 'annual' ? `${c.name} ${brl(c.amount)}` : `${CHANGE_WORDS[c.type]} ${c.name}`,
    )
    .join(' · ')

function Forecast() {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)

  return (
    <Card>
      <CardHeader title="Próximos meses" />
      <p className="mb-1 text-[13px] text-muted-foreground">
        Sobra prevista com salário e contas. Gastos do dia a dia e Uber ainda não entram.
      </p>
      {forecast(data, k).map((row) => (
        <div
          key={row.month}
          className="flex items-center justify-between gap-2.5 border-b px-0.5 py-2.5 last:border-b-0"
        >
          <div>
            <b className="font-semibold">{capitalize(monthLong(row.month))}</b>
            {row.changes.length > 0 && (
              <small className="block text-[13px] text-muted-foreground">{changeText(row)}</small>
            )}
          </div>
          <span
            className={cn('font-semibold whitespace-nowrap', row.left < 0 && 'text-destructive')}
          >
            {signed(row.left)}
          </span>
        </div>
      ))}
    </Card>
  )
}

function GoalsSummary() {
  const { goTab } = useApp()
  const goals = useAppStore((s) => s.data.goals)
  if (!goals.length) return null

  return (
    <Card>
      <CardHeader title="Metas">
        <LinkButton onClick={() => goTab('metas')}>Ver metas</LinkButton>
      </CardHeader>
      {goals.map((g) => {
        const saved = goalSaved(g)
        const icon = g.icon || 'target'
        return (
          <button
            key={g.id}
            type="button"
            className="block w-full border-b py-2.5 last:border-b-0"
            onClick={() => goTab('metas')}
          >
            <div className="flex items-center gap-2.5 text-[15px]">
              <Avatar name={icon} />
              <b className="flex-1 text-left font-medium">{g.name}</b>
              <span className="text-[13px] text-muted-foreground">
                {brl(saved)} de {brl(g.target)}
              </span>
            </div>
            <ProgressBar
              value={g.target ? Math.min(saved / g.target, 1) : 0}
              color={iconOf(icon).color}
            />
          </button>
        )
      })}
    </Card>
  )
}

function SubTitle({ children }: { children: ReactNode }) {
  return (
    <div className="mt-[18px] mb-1.5 flex items-center justify-between text-sm font-semibold">
      {children}
    </div>
  )
}

function Details({ totals }: { totals: MonthTotals }) {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const { month } = totals

  const stats: [string, number][] = [
    ['Contas do mês', totals.fixedTotal],
    ['Gastos e limites', totals.limitTotal + totals.otherTotal],
    ['Já pago', totals.paidTotal],
    ['Falta pagar', totals.fixedTotal - totals.paidTotal],
    ['Guardado em metas', totals.saved],
    ['Salário', totals.salary],
    ['Ganhos Uber', totals.uber],
    ['Gastos seus com o carro', totals.carMine],
  ]
  const installments = totals.items.filter((f) => f.kind === 'parcela')
  const history = leftHistory(data, k)
  const highest = Math.max(1, ...history.map((r) => Math.abs(r.left)))

  const byCategory = new Map<string, { value: number; icon: string }>()
  month.vars.forEach((v) => {
    const name = categoryName(data, v.cat)
    const entry = byCategory.get(name) ?? { value: 0, icon: categoryIcon(data, v.cat) }
    byCategory.set(name, { ...entry, value: entry.value + v.amount })
  })
  if (totals.carMine) byCategory.set('Carro', { value: totals.carMine, icon: 'car' })
  const categories = [...byCategory].sort((a, b) => b[1].value - a[1].value)

  return (
    <details className="group mt-3.5 rounded-2xl border bg-card shadow-sm">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-[18px] py-4 font-semibold [&::-webkit-details-marker]:hidden">
        Mais detalhes do mês
        <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-[18px] pb-[18px]">
        <div className="grid grid-cols-2 gap-2.5">
          {stats.map(([label, value]) => (
            <Stat key={label} label={label} value={brl(value)} />
          ))}
        </div>

        <SubTitle>
          Rendas extras
          <SmallButton variant="outline" onClick={() => openSheet({ type: 'extra' })}>
            Adicionar
          </SmallButton>
        </SubTitle>
        {month.extras.length ? (
          month.extras.map((x) => (
            <Row
              key={x.id}
              icon="wallet"
              title={x.desc}
              value={`+${brl(x.amount)}`}
              valueClass="text-ok"
              onClick={() => openSheet({ type: 'extra', id: x.id })}
            />
          ))
        ) : (
          <Muted>Nenhuma renda extra neste mês.</Muted>
        )}

        <SubTitle>Parcelas</SubTitle>
        {installments.length ? (
          installments.map((f) => {
            const n = installmentNumber(f, k)
            const remaining = f.total! - n
            return (
              <Row
                key={f.id}
                icon={billIcon(f)}
                title={f.name}
                subtitle={`Parcela ${n} de ${f.total} · ${remaining === 0 ? 'última' : `faltam ${remaining}`}`}
                valueClass="text-ok"
                value={
                  <>
                    +{brl(amt(data, f, k))}
                    <small className="block text-xs font-normal text-muted-foreground">
                      a partir de {short(keyOf(idx(f.start!) + f.total!))}
                    </small>
                  </>
                }
                onClick={() => openSheet({ type: 'bill', id: f.id })}
              />
            )
          })
        ) : (
          <Muted>
            Nenhuma conta parcelada. Ao criar ou editar uma conta, escolha o tipo Parcelada.
          </Muted>
        )}

        <SubTitle>Sobra nos últimos meses</SubTitle>
        {history.map((r) => (
          <BarRow
            key={r.month}
            label={short(r.month)}
            value={signed(r.left)}
            ratio={Math.abs(r.left) / highest}
            negative={r.left < 0}
          />
        ))}
        {history.length < 2 && <Muted>O gráfico vai enchendo conforme os meses passam.</Muted>}

        <SubTitle>Gastos por categoria</SubTitle>
        {categories.length ? (
          categories.map(([name, c]) => (
            <BarRow
              key={name}
              label={name}
              value={brl(c.value)}
              ratio={c.value / categories[0][1].value}
              color={iconOf(c.icon).color}
              dot
            />
          ))
        ) : (
          <Muted>Nenhum gasto neste mês.</Muted>
        )}
      </div>
    </details>
  )
}

export function ResumoScreen() {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const totals = calc(data, k)
  const limits = totals.items.filter((f) => f.kind === 'limite')

  return (
    <>
      <BackupReminder />
      <Hero totals={totals} />
      <Upcoming totals={totals} />
      {limits.length > 0 && (
        <Card>
          <CardHeader title="Limites do mês" />
          {limits.map((f) => (
            <LimitRow key={f.id} bill={f} totals={totals} />
          ))}
        </Card>
      )}
      <CarSummary />
      <Forecast />
      <GoalsSummary />
      <Details totals={totals} />
    </>
  )
}
