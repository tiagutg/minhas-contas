import { Search } from 'lucide-react'
import { useApp } from '@/features/app-context'
import { Card, CardHeader, EmptyState, GroupLabel, Row, SmallButton } from '@/features/common/ui'
import { categoryName } from '@/domain/bills'
import { categoryIcon } from '@/domain/categories'
import { brl, sum } from '@/domain/format'
import { monthLong, ymd } from '@/domain/months'
import type { Expense, IsoDate } from '@/domain/types'
import { useAppStore } from '@/store'

function ExpenseRow({ expense: v, withDate }: { expense: Expense; withDate?: boolean }) {
  const { openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const date = v.date.split('-').reverse().join('/')

  return (
    <Row
      icon={categoryIcon(data, v.cat)}
      title={v.desc}
      subtitle={categoryName(data, v.cat) + (withDate ? ` · ${date}` : '')}
      value={brl(v.amount)}
      onClick={() => openSheet({ type: 'expense', id: v.id, month: v.date.slice(0, 7) })}
    />
  )
}

function dayLabel(date: IsoDate) {
  const now = new Date()
  if (date === ymd(now)) return 'Hoje'
  if (date === ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Ontem'
  return `${date.slice(8)}/${date.slice(5, 7)}`
}

export function GastosScreen() {
  const { month: k, openSheet, query, setQuery } = useApp()
  const data = useAppStore((s) => s.data)
  const expenses = data.months[k]?.vars ?? []
  const search = query.trim().toLowerCase()

  const results = search
    ? Object.values(data.months)
        .flatMap((m) => m.vars)
        .filter((v) => `${v.desc} ${categoryName(data, v.cat)}`.toLowerCase().includes(search))
        .sort((a, b) => b.date.localeCompare(a.date))
    : []
  const days = [...new Set(expenses.map((v) => v.date))].sort().reverse()
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

  return (
    <Card>
      <CardHeader title="Gastos">
        <SmallButton onClick={() => openSheet({ type: 'expense' })}>Novo gasto</SmallButton>
      </CardHeader>
      <label className="relative mb-1.5 block">
        <Search className="absolute top-3 left-3 size-5 text-muted-foreground" />
        <input
          type="search"
          aria-label="Buscar gastos"
          placeholder="Buscar em todos os meses"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-11 w-full rounded-[11px] border bg-muted py-2 pr-3 pl-10 text-base"
        />
      </label>
      <p data-testid="resumo-gastos" className="mx-0.5 my-1 text-[13px] text-muted-foreground">
        {search
          ? `${count(results.length, 'resultado', 'resultados')} · ${brl(sum(results))}`
          : expenses.length > 0 &&
            `${count(expenses.length, 'gasto', 'gastos')} em ${monthLong(k)} · ${brl(sum(expenses))}`}
      </p>

      {search ? (
        results.length ? (
          results.slice(0, 200).map((v) => <ExpenseRow key={v.id} expense={v} withDate />)
        ) : (
          <EmptyState icon="search" title="Nada encontrado">
            Tente outra palavra.
          </EmptyState>
        )
      ) : days.length ? (
        days.map((day) => {
          const items = expenses.filter((v) => v.date === day)
          return (
            <div key={day}>
              <GroupLabel label={dayLabel(day)} value={brl(sum(items))} />
              {items.map((v) => (
                <ExpenseRow key={v.id} expense={v} />
              ))}
            </div>
          )
        })
      ) : (
        <EmptyState
          icon="bag"
          title="Nenhum gasto neste mês"
          action={{ label: 'Lançar gasto', onClick: () => openSheet({ type: 'expense' }) }}
        >
          Lance aqui o que você gasta no dia a dia: lanche, mercado, gasolina.
        </EmptyState>
      )}
    </Card>
  )
}
