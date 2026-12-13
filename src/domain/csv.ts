/** Planilha do mês, no formato que o Excel em português abre direto. */
import { amt, calc, categoryName } from './bills'
import { logTitle } from './car'
import { brl, toInput } from './format'
import { capitalize, monthLong } from './months'
import type { AppData, BillKind, IsoDate, MonthKey } from './types'

const quote = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`
const row = (...values: string[]) => values.map(quote).join(';')
const brDate = (date: IsoDate) => date.split('-').reverse().join('/')
const byDate = <T extends { date: IsoDate }>(items: T[]) =>
  [...items].sort((a, b) => a.date.localeCompare(b.date))

const KIND_LABEL: Record<BillKind, string> = {
  fixa: 'Fixa',
  parcela: 'Parcelada',
  anual: 'Anual',
  limite: 'Limite',
}

export function buildCSV(data: AppData, k: MonthKey): string {
  const totals = calc(data, k)
  const { month } = totals
  const partner = data.car?.partner || 'Namorada'
  const lines = [row('Minhas Contas', `${capitalize(monthLong(k))} de ${k.slice(0, 4)}`), '']

  lines.push(row('Resumo', 'Valor'))
  const summary: [string, number][] = [
    ['Salário', totals.salary],
    ['Rendas extras', totals.extras],
    ['Ganhos Uber', totals.uber],
    ['Gastos seus com o carro', totals.carMine],
    ['Contas do mês', totals.fixedTotal],
    ['Limites', totals.limitTotal],
    ['Gastos fora de limites', totals.otherTotal],
    ['Guardado em metas', totals.saved],
    ['Sobra', totals.left],
  ]
  summary.forEach(([label, value]) => lines.push(`${quote(label)};${toInput(value)}`))

  lines.push('', row('Conta', 'Tipo', 'Valor', 'Vencimento', 'Situação'))
  totals.items.forEach((f) => {
    const state =
      f.kind === 'limite'
        ? `Usado ${brl(totals.spent[f.id] || 0)}`
        : month.paid[f.id]
          ? 'Paga'
          : 'A pagar'
    const amount = toInput(amt(data, f, k))
    lines.push(
      [quote(f.name), quote(KIND_LABEL[f.kind]), amount, quote(f.due || ''), quote(state)].join(
        ';',
      ),
    )
  })

  lines.push('', row('Data', 'Gasto', 'Categoria', 'Valor'))
  byDate(month.vars).forEach((v) =>
    lines.push(`${row(brDate(v.date), v.desc, categoryName(data, v.cat))};${toInput(v.amount)}`),
  )

  if (month.extras.length) {
    lines.push('', row('Renda extra', 'Valor'))
    month.extras.forEach((x) => lines.push(`${quote(x.desc)};${toInput(x.amount)}`))
  }

  if (month.car.length || month.uber.length) {
    lines.push('', row('Data', 'Carro', 'Quem pagou', 'Valor'))
    byDate(month.car).forEach((x) => {
      const who = x.who === 'eu' ? 'Você' : partner
      lines.push(`${row(brDate(x.date), logTitle(x), who)};${toInput(x.amount)}`)
    })
    month.uber.forEach((u) =>
      lines.push(`${row(brDate(u.date), 'Ganho Uber', '')};${toInput(u.amount)}`),
    )
  }

  // O BOM faz o Excel reconhecer os acentos.
  return `\uFEFF${lines.join('\r\n')}`
}
