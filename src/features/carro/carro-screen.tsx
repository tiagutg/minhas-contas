import { Button } from '@/components/ui/button'
import { useApp } from '@/features/app-context'
import { BillRow } from '@/features/bills/bill-rows'
import {
  Avatar,
  BarRow,
  Card,
  CardHeader,
  EmptyState,
  Muted,
  Row,
  SmallButton,
  Stat,
} from '@/features/common/ui'
import type { SheetSpec } from '@/features/sheet-types'
import { amt, byDue } from '@/domain/bills'
import { carCalc, coverage, kmStats, uberWeeklyGoal } from '@/domain/car'
import { billIcon } from '@/domain/categories'
import { brl, sum } from '@/domain/format'
import { monthLong, short } from '@/domain/months'
import type { CarLog, FuelUse } from '@/domain/types'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

const USE_LABEL: Record<FuelUse, string> = {
  trabalho: 'Trabalho dela',
  uber: 'Uber',
  lazer: 'Lazer',
}
const USE_COLOR: [FuelUse, string][] = [
  ['trabalho', '#ec4899'],
  ['uber', '#22c55e'],
  ['lazer', '#8b5cf6'],
]

const logTitle = (log: CarLog) =>
  log.type === 'gas' ? `Gasolina · ${USE_LABEL[log.use!] ?? ''}` : (log.desc ?? '')

const dayMonth = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`

function HeroLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2.5 py-[3px] text-sm">
      <span>{label}</span>
      <b className="whitespace-nowrap">{value}</b>
    </div>
  )
}

function CarHero() {
  const { month: k } = useApp()
  const data = useAppStore((s) => s.data)
  const car = carCalc(data, k)
  const percent = Math.round(coverage(car.uber, car.covered) * 100)
  const goal = uberWeeklyGoal(car.balance, car.totals.month.uber, k)

  return (
    <div
      className={cn(
        'mt-3.5 rounded-2xl p-[18px] text-white shadow-[0_12px_30px_-12px_rgba(15,23,42,.6)]',
        car.balance < 0
          ? 'bg-[linear-gradient(140deg,#fb7185_0%,#e11d48_50%,#9f1239_100%)]'
          : 'bg-[linear-gradient(140deg,#475569_0%,#1e293b_55%,#0f172a_100%)]',
      )}
    >
      <div className="text-sm text-white/85">
        {data.car!.name} em {monthLong(k)}
      </div>
      <div
        data-testid="saldo-carro"
        className="mt-1 mb-2.5 text-[clamp(38px,11vw,50px)] leading-[1.1] font-bold tracking-tight whitespace-nowrap"
      >
        {car.balance < 0 ? '-' : ''}
        {brl(Math.abs(car.balance))}
      </div>
      <div className="inline-block rounded-[10px] bg-white/15 px-3 py-[7px] text-sm font-medium">
        {car.covered || car.uber
          ? car.balance >= 0
            ? 'Sobrou do Uber depois de pagar o carro'
            : 'Faltou para o Uber cobrir o carro'
          : 'Lance os ganhos do Uber e os custos do carro'}
      </div>
      <div className="mt-[18px] mb-2.5 h-3 overflow-hidden rounded-full bg-white/20">
        <i className="block h-full bg-amber-400" style={{ width: `${percent}%` }} />
      </div>
      <HeroLine label="O Uber cobriu" value={`${percent}% dos custos`} />
      <HeroLine label="Ganhos Uber" value={brl(car.uber)} />
      <HeroLine label="Custos pagos pelo Uber" value={brl(car.covered)} />
      {goal && (
        <div className="mt-2 border-t border-white/20 pt-2.5">
          <HeroLine label="Meta por semana até o fim do mês" value={brl(goal.perWeek)} />
          <HeroLine label="Feito nesta semana" value={brl(goal.thisWeek)} />
        </div>
      )}
      <p className="mt-1.5 text-[13px] opacity-70">
        Parcela, seguro, manutenção e gasolina do Uber.
      </p>
    </div>
  )
}

function QuickActions() {
  const { openSheet } = useApp()
  const actions: [string, string, SheetSpec][] = [
    ['fuel', 'Abastecer', { type: 'refuel' }],
    ['cash', 'Ganho Uber', { type: 'uber' }],
    ['wrench', 'Manutenção', { type: 'maintenance' }],
    ['cal', 'Conta', { type: 'bill', car: true }],
  ]
  return (
    <div className="mt-3.5 grid grid-cols-4 gap-2">
      {actions.map(([icon, label, spec]) => (
        <button
          key={label}
          type="button"
          onClick={() => openSheet(spec)}
          className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border bg-card px-0.5 py-3 text-xs font-medium shadow-sm"
        >
          <Avatar name={icon} className="size-9" />
          {label}
        </button>
      ))}
    </div>
  )
}

function CarBills() {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const car = carCalc(data, k)
  // Parcelas que ainda vão começar também aparecem, para não serem esquecidas.
  const future = data.fixed.filter(
    (f) => f.car && f.kind === 'parcela' && f.start! > k && !(f.until && f.until <= f.start!),
  )

  return (
    <Card>
      <CardHeader title="Contas do carro" />
      {[...car.bills].sort(byDue).map((f) => (
        <BillRow key={f.id} bill={f} totals={car.totals} />
      ))}
      {future.map((f) => (
        <Row
          key={f.id}
          icon={billIcon(f)}
          title={f.name}
          subtitle={`Começa em ${short(f.start!)}${f.due ? `, vence dia ${f.due}` : ''} · ${f.total} parcelas`}
          value={brl(amt(data, f, f.start!))}
          valueClass="font-medium text-muted-foreground"
          onClick={() => openSheet({ type: 'bill', id: f.id })}
        />
      ))}
      {!car.bills.length && !future.length && (
        <EmptyState
          icon="cal"
          title="Nenhuma conta do carro"
          action={{
            label: 'Adicionar conta',
            onClick: () => openSheet({ type: 'bill', car: true }),
          }}
        >
          Adicione a parcela do financiamento e o seguro.
        </EmptyState>
      )}
    </Card>
  )
}

function PartnerCard({ partner }: { partner: string }) {
  const { openSheet } = useApp()
  const sendLink = () => {
    const url = `${location.origin}${location.pathname}#abastecer`
    const text = `Link para lançar os abastecimentos do carro: ${url}`
    if (typeof navigator.share === 'function') navigator.share({ text }).catch(() => {})
    else location.href = `https://wa.me/?text=${encodeURIComponent(text)}`
  }

  return (
    <Card>
      <CardHeader title={`Abastecimentos de ${partner}`} />
      <p className="mb-3 text-[13px] text-muted-foreground">
        {partner} preenche um formulário no celular e te manda pelo WhatsApp. Você copia a mensagem
        e cola aqui.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="outline" className="h-11" onClick={sendLink}>
          Enviar link
        </Button>
        <Button className="h-11" onClick={() => openSheet({ type: 'paste' })}>
          Colar mensagem
        </Button>
      </div>
    </Card>
  )
}

function FuelCard({ partner }: { partner: string }) {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const { gas, use } = carCalc(data, k)
  const total = sum(gas)
  const paidBy = (label: string, who: 'eu' | 'ela', color: string) => {
    const value = sum(gas.filter((x) => x.who === who))
    return (
      <BarRow
        label={label}
        value={brl(value)}
        ratio={total ? value / total : 0}
        color={color}
        dot
      />
    )
  }

  return (
    <Card>
      <CardHeader title="Gasolina do mês" />
      {gas.length ? (
        <>
          <HeroLine label="Total no mês" value={brl(total)} />
          <p className="mt-[18px] mb-1.5 text-sm font-semibold">Para que</p>
          {USE_COLOR.map(([id, color]) => (
            <BarRow
              key={id}
              label={USE_LABEL[id]}
              value={brl(use[id] || 0)}
              ratio={total ? (use[id] || 0) / total : 0}
              color={color}
              dot
            />
          ))}
          <p className="mt-[18px] mb-1.5 text-sm font-semibold">Quem pagou</p>
          {paidBy('Você', 'eu', '#3b82f6')}
          {paidBy(partner, 'ela', '#ec4899')}
        </>
      ) : (
        <EmptyState
          icon="fuel"
          title="Nenhum abastecimento neste mês"
          action={{ label: 'Abastecer', onClick: () => openSheet({ type: 'refuel' }) }}
        >
          Lance sempre que você ou {partner} colocarem gasolina.
        </EmptyState>
      )}
    </Card>
  )
}

function CarLogs({ partner }: { partner: string }) {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const month = data.months[k]
  const entries = [
    ...(month?.car ?? []).map((log) => ({ date: log.date, log, uber: undefined })),
    ...(month?.uber ?? []).map((uber) => ({ date: uber.date, log: undefined, uber })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Card>
      <CardHeader title="Lançamentos do mês" />
      {!entries.length && <Muted>Nada lançado neste mês.</Muted>}
      {entries.map(({ date, log, uber }) => {
        if (uber)
          return (
            <Row
              key={uber.id}
              icon="cash"
              title="Ganho Uber"
              subtitle={dayMonth(date) + (uber.km ? ` · ${uber.km} km rodados` : '')}
              value={`+${brl(uber.amount)}`}
              valueClass="text-ok"
              onClick={() => openSheet({ type: 'uber', id: uber.id, month: date.slice(0, 7) })}
            />
          )
        const mine = log.who === 'eu'
        const liters = log.liters ? ` · ${String(log.liters).replace('.', ',')} L` : ''
        return (
          <Row
            key={log.id}
            icon={log.type === 'gas' ? 'fuel' : log.type === 'manut' ? 'wrench' : 'car'}
            title={logTitle(log)}
            subtitle={`${dayMonth(date)} · ${mine ? 'você pagou' : `${partner} pagou`}${liters}`}
            value={brl(log.amount)}
            valueClass={mine ? undefined : 'font-medium text-muted-foreground'}
            onClick={() =>
              openSheet({
                type: log.type === 'gas' ? 'refuel' : 'maintenance',
                id: log.id,
                month: date.slice(0, 7),
              })
            }
          />
        )
      })}
    </Card>
  )
}

function CarTodos() {
  const { openSheet } = useApp()
  const todos = useAppStore((s) => s.data.carTodo)

  return (
    <Card>
      <CardHeader title="Manutenção pendente">
        <SmallButton variant="outline" onClick={() => openSheet({ type: 'todo' })}>
          Adicionar
        </SmallButton>
      </CardHeader>
      {todos.length ? (
        <>
          {todos.map((t) => (
            <Row
              key={t.id}
              icon="wrench"
              title={t.name}
              subtitle="Toque para editar ou marcar como feita"
              value={t.est ? brl(t.est) : ''}
              onClick={() => openSheet({ type: 'todo', id: t.id })}
            />
          ))}
          <div className="mt-2 flex justify-between gap-2.5 text-sm">
            <span className="text-muted-foreground">Total previsto</span>
            <b>{brl(todos.reduce((s, t) => s + (t.est || 0), 0))}</b>
          </div>
        </>
      ) : (
        <Muted>
          Anote o que o carro vai precisar, como pneus ou freios, e quanto deve custar. Assim você
          sabe quanto juntar.
        </Muted>
      )}
    </Card>
  )
}

function Consumption() {
  const data = useAppStore((s) => s.data)
  const stats = kmStats(data)

  return (
    <Card>
      <CardHeader title="Consumo" />
      {stats.count < 2 ? (
        <Muted>
          Ao abastecer, anote o km do painel e os litros. A partir do segundo registro o app calcula
          o consumo e o custo por km. O cálculo fica mais certo se você encher o tanque.
        </Muted>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <Stat
            label="Km por litro"
            value={
              stats.kmPerLiter
                ? `${stats.kmPerLiter.toFixed(1).replace('.', ',')} km/l`
                : 'Anote os litros'
            }
          />
          <Stat
            label="Gasolina por km"
            value={stats.costPerKm != null ? brl(stats.costPerKm) : 'Sem dados'}
          />
          <Stat
            label="Preço médio do litro"
            value={stats.pricePerLiter ? brl(stats.pricePerLiter) : 'Anote os litros'}
          />
          <Stat label="Último km" value={stats.lastKm!.toLocaleString('pt-BR')} />
        </div>
      )}
    </Card>
  )
}

export function CarroScreen() {
  const { openSheet } = useApp()
  const car = useAppStore((s) => s.data.car)

  if (!car)
    return (
      <Card>
        <EmptyState
          icon="car"
          title="Configure seu carro"
          action={{ label: 'Configurar carro', onClick: () => openSheet({ type: 'carSettings' }) }}
        >
          Organize parcela, seguro, gasolina e manutenção, e veja se o Uber está pagando o carro.
        </EmptyState>
      </Card>
    )

  const partner = car.partner || 'Namorada'
  return (
    <>
      <CarHero />
      <QuickActions />
      <CarBills />
      <PartnerCard partner={partner} />
      <FuelCard partner={partner} />
      <CarLogs partner={partner} />
      <CarTodos />
      <Consumption />
      <Button
        variant="ghost"
        className="mt-2.5 h-11 w-full text-primary"
        onClick={() => openSheet({ type: 'carSettings' })}
      >
        Editar dados do carro
      </Button>
    </>
  )
}
