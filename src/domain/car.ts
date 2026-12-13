import { amt, calc } from './bills'
import { sum } from './format'
import { daysInMonth, monthOf, ymd } from './months'
import type { AppData, CarLog, FuelUse, MonthKey, UberEntry } from './types'

/** Custos do carro no mês e quanto o Uber cobriu deles. */
export function carCalc(data: AppData, k: MonthKey) {
  const totals = calc(data, k)
  const logs = totals.month.car ?? []
  const bills = totals.items.filter((f) => f.car && f.kind !== 'limite')
  const billsTotal = bills.reduce((s, f) => s + amt(data, f, k), 0)
  const gas = logs.filter((x) => x.type === 'gas')
  const use: Record<FuelUse, number> = { trabalho: 0, uber: 0, lazer: 0 }
  gas.forEach((x) => (use[x.use!] = (use[x.use!] || 0) + x.amount))
  // O Uber paga parcela, seguro, manutenção e a gasolina do próprio Uber.
  const covered =
    billsTotal + sum(logs.filter((x) => x.who === 'eu' && (x.type !== 'gas' || x.use === 'uber')))
  return {
    totals,
    logs,
    bills,
    billsTotal,
    gas,
    use,
    covered,
    uber: totals.uber,
    balance: totals.uber - covered,
  }
}

/** Fração dos custos coberta pelo Uber, de 0 a 1. */
export function coverage(uber: number, covered: number): number {
  if (covered) return Math.min(uber / covered, 1)
  return uber > 0 ? 1 : 0
}

/**
 * Meta semanal para o Uber cobrir o que falta. Só existe no mês atual e
 * enquanto o saldo estiver negativo.
 */
export function uberWeeklyGoal(
  balance: number,
  entries: UberEntry[],
  k: MonthKey,
  now = new Date(),
) {
  if (k !== monthOf(now) || balance >= 0) return null
  const daysLeft = daysInMonth(+k.slice(0, 4), +k.slice(5)) - now.getDate() + 1
  const weeks = Math.max(1, Math.ceil(daysLeft / 7))
  const monday = ymd(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)),
  )
  return { perWeek: -balance / weeks, thisWeek: sum(entries.filter((u) => u.date >= monday)) }
}

/** Consumo, custo por km e preço do litro, a partir dos abastecimentos com km. */
export function kmStats(data: AppData) {
  const all: CarLog[] = []
  Object.values(data.months).forEach((m) =>
    (m.car ?? []).forEach((x) => {
      if (x.type === 'gas' && x.km! > 0) all.push(x)
    }),
  )
  all.sort((a, b) => a.km! - b.km!)

  const perLiter: number[] = []
  for (let i = 1; i < all.length; i++) {
    const distance = all[i].km! - all[i - 1].km!
    if (distance > 0 && all[i].liters! > 0) perLiter.push(distance / all[i].liters!)
  }
  let costPerKm: number | null = null
  if (all.length >= 2) {
    const distance = all[all.length - 1].km! - all[0].km!
    if (distance > 0) costPerKm = sum(all.slice(1)) / distance
  }
  const withLiters = all.filter((x) => x.liters! > 0)
  const recent = perLiter.slice(-5)

  return {
    count: all.length,
    kmPerLiter: recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : null,
    costPerKm,
    pricePerLiter: withLiters.length
      ? sum(withLiters) / withLiters.reduce((s, x) => s + x.liters!, 0)
      : null,
    lastKm: all.length ? all[all.length - 1].km! : null,
  }
}

export const CAR_USE_LABEL: Record<FuelUse, string> = {
  trabalho: 'Trabalho dela',
  uber: 'Uber',
  lazer: 'Lazer',
}

/** Nome de um lançamento do carro nas listas e na planilha. */
export const logTitle = (log: CarLog) =>
  log.type === 'gas' ? `Gasolina · ${CAR_USE_LABEL[log.use!] ?? ''}` : (log.desc ?? '')
