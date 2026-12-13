import { sum } from './format'
import { daysInMonth, idx, keyOf, monthOf } from './months'
import type { AppData, Bill, Goal, HistoryEntry, Month, MonthKey } from './types'

export const emptyMonth = (): Month => ({
  paid: {},
  vars: [],
  extras: [],
  car: [],
  uber: [],
  vals: {},
})

/** Valor vigente num mês, segundo o histórico. */
export function atHist(history: HistoryEntry[], k: MonthKey): number {
  let amount = history[0] ? history[0].amount : 0
  for (const h of history) if (h.from <= k) amount = h.amount
  return amount
}

/** Novo histórico em que `amount` vale de `k` em diante. */
export function setHist(history: HistoryEntry[], k: MonthKey, amount: number): HistoryEntry[] {
  return [...history.filter((h) => h.from < k), { from: k, amount }]
}

/** Valor da conta no mês: o informado para o mês ou o do histórico. */
export function amt(data: AppData, bill: Bill, k: MonthKey): number {
  const override = data.months[k]?.vals?.[bill.id]
  return override != null ? override : atHist(bill.hist, k)
}

/** A conta existe no mês? */
export function act(bill: Bill, k: MonthKey): boolean {
  if (bill.until && k >= bill.until) return false
  if (bill.kind === 'parcela') {
    const start = bill.start!
    return k >= start && idx(k) - idx(start) < bill.total!
  }
  if (bill.kind === 'anual') return k >= bill.from && +k.slice(5, 7) === +bill.month!
  return k >= bill.from
}

export const activeBills = (data: AppData, k: MonthKey) => data.fixed.filter((f) => act(f, k))

/** Número da parcela no mês, começando em 1. */
export const installmentNumber = (bill: Bill, k: MonthKey) => idx(k) - idx(bill.start!) + 1

export function salAt(data: AppData, k: MonthKey): number {
  const override = data.months[k]?.salOv
  return override != null ? override : atHist(data.salHist, k)
}

export const goalSaved = (goal: Goal) => sum(goal.deps)

export function categoryName(data: AppData, cat: string): string {
  if (!cat.startsWith('lim:')) return cat
  return data.fixed.find((f) => `lim:${f.id}` === cat)?.name ?? 'Outros'
}

/** Totais do mês. Não altera os dados. */
export function calc(data: AppData, k: MonthKey) {
  const month = data.months[k] ?? emptyMonth()
  const items = activeBills(data, k)
  const limitIds = new Set(items.filter((f) => f.kind === 'limite').map((f) => `lim:${f.id}`))
  let fixedTotal = 0
  let limitTotal = 0
  let paidTotal = 0
  const spent: Record<string, number> = {}

  items.forEach((f) => {
    const amount = amt(data, f, k)
    if (f.kind === 'limite') {
      const used = sum(month.vars.filter((v) => v.cat === `lim:${f.id}`))
      spent[f.id] = used
      // Um limite pesa o teto inteiro, ou o gasto real se passar dele.
      limitTotal += Math.max(amount, used)
    } else {
      fixedTotal += amount
      if (month.paid[f.id]) paidTotal += amount
    }
  })

  const otherTotal = sum(month.vars.filter((v) => !limitIds.has(v.cat)))
  const saved = data.goals.reduce(
    (s, g) => s + sum(g.deps.filter((d) => d.date.slice(0, 7) === k)),
    0,
  )
  const salary = salAt(data, k)
  const extras = sum(month.extras)
  const uber = sum(month.uber ?? [])
  const carMine = sum((month.car ?? []).filter((x) => x.who === 'eu'))
  const income = salary + extras + uber

  return {
    month,
    items,
    fixedTotal,
    limitTotal,
    otherTotal,
    paidTotal,
    salary,
    extras,
    uber,
    carMine,
    income,
    spent,
    saved,
    left: income - fixedTotal - limitTotal - otherTotal - saved - carMine,
  }
}

export type MonthTotals = ReturnType<typeof calc>

export interface BillStatus {
  text: string
  tone: 'paid' | 'late' | 'soon'
  /** Menor aparece primeiro na lista. */
  order: number
}

/** Situação da conta no mês, ou `null` quando não há nada a destacar. */
export function status(bill: Bill, month: Month, k: MonthKey, now = new Date()): BillStatus | null {
  if (bill.kind === 'limite') return null
  if (month.paid[bill.id]) return { text: 'Paga', tone: 'paid', order: 9 }
  const current = monthOf(now)
  if (k < current) return { text: 'Não paga', tone: 'late', order: 0 }
  if (k > current || !bill.due) return null
  const today = now.getDate()
  const due = +bill.due
  if (due < today) return { text: 'Atrasada', tone: 'late', order: 0 }
  if (due === today) return { text: 'Vence hoje', tone: 'soon', order: 1 }
  if (due - today <= 3) {
    const days = due - today
    return { text: `Vence em ${days} ${days === 1 ? 'dia' : 'dias'}`, tone: 'soon', order: 2 }
  }
  return null
}

export const byDue = (a: Bill, b: Bill) =>
  (+a.due || 99) - (+b.due || 99) || a.name.localeCompare(b.name)

/** Contas do mês ainda não pagas, na ordem em que o Resumo mostra. */
export function unpaidBills(data: AppData, k: MonthKey, now = new Date()): Bill[] {
  const month = data.months[k] ?? emptyMonth()
  const order = (f: Bill) => status(f, month, k, now)?.order ?? 5
  return activeBills(data, k)
    .filter((f) => f.kind !== 'limite' && !month.paid[f.id])
    .sort((a, b) => order(a) - order(b) || byDue(a, b))
}

/** Quanto dá para gastar por dia no mês, em texto do cartão principal. */
export function dailyBudget(totals: MonthTotals, k: MonthKey, now = new Date()) {
  const current = monthOf(now)
  const days = daysInMonth(+k.slice(0, 4), +k.slice(5))
  if (totals.income <= 0) return { type: 'no-income' as const }
  if (totals.left < 0) return { type: 'over' as const }
  if (k === current)
    return { type: 'current' as const, perDay: totals.left / (days - now.getDate() + 1) }
  if (k > current) return { type: 'future' as const, perDay: totals.left / days }
  return { type: 'closed' as const }
}

/** Sobra dos últimos meses (até seis), terminando em `k`. */
export function leftHistory(data: AppData, k: MonthKey) {
  const rows: { month: MonthKey; left: number }[] = []
  for (let i = Math.max(idx(data.created), idx(k) - 5); i <= idx(k); i++) {
    const month = keyOf(i)
    rows.push({ month, left: calc(data, month).left })
  }
  return rows
}

export interface ForecastRow {
  month: MonthKey
  left: number
  /** Mudanças do mês: parcelas que começam ou terminam e contas anuais. */
  changes: (
    | { type: 'starts' | 'last' | 'ended'; name: string }
    | { type: 'annual'; name: string; amount: number }
  )[]
}

/** Sobra prevista para os próximos seis meses, só com salário e contas. */
export function forecast(data: AppData, k: MonthKey): ForecastRow[] {
  return Array.from({ length: 6 }, (_, n) => {
    const i = idx(k) + n + 1
    const month = keyOf(i)
    const items = activeBills(data, month)
    const left = salAt(data, month) - items.reduce((s, f) => s + amt(data, f, month), 0)
    const changes: ForecastRow['changes'] = []
    data.fixed.forEach((f) => {
      if (f.kind !== 'parcela') return
      const before = act(f, keyOf(i - 1))
      const current = act(f, month)
      const after = act(f, keyOf(i + 1))
      if (current && !before) changes.push({ type: 'starts', name: f.name })
      if (current && !after) changes.push({ type: 'last', name: f.name })
      if (before && !current) changes.push({ type: 'ended', name: f.name })
    })
    items
      .filter((f) => f.kind === 'anual')
      .forEach((f) => changes.push({ type: 'annual', name: f.name, amount: amt(data, f, month) }))
    return { month, left, changes }
  })
}

/** Dias inteiros desde o último backup. */
export const daysSince = (time: number, now = Date.now()) => Math.floor((now - time) / 864e5)

/** O lembrete de backup deve aparecer? */
export function needsBackup(data: AppData, now = Date.now()): boolean {
  const DAY = 864e5
  const hasData =
    data.fixed.length > 0 ||
    Object.values(data.months).some((m) => m.vars.length > 0 || m.car.length > 0)
  return (
    hasData &&
    now - (data.lastBackup || 0) > 7 * DAY &&
    now - (data.since || now) > 3 * DAY &&
    now > (data.bkSnooze || 0)
  )
}

/** Devolve o mês dos dados, criando um vazio se ainda não existir. */
export function ensureMonth(data: AppData, k: MonthKey): Month {
  return (data.months[k] ??= emptyMonth())
}
