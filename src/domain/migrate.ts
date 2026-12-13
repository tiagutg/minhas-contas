import { monthOf } from './months'
import type { AppData } from './types'

/** Estado de quem abre o app pela primeira vez. */
export function fresh(now = new Date()): AppData {
  return {
    v: 3,
    salHist: [{ from: '0000-00', amount: 0 }],
    fixed: [],
    months: {},
    created: monthOf(now),
    goals: [],
    onboarded: false,
    imported: [],
    since: now.getTime(),
    carTodo: [],
    car: null,
  }
}

/**
 * Converte dados das versões 1 e 2 para a versão 3 e preenche campos que faltam.
 * Devolve `null` se não forem dados do app. Não altera o objeto recebido.
 */
export function migrate(input: unknown, now = new Date()): AppData | null {
  // Os formatos antigos não têm tipo; a conversão trabalha sobre uma cópia solta.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const source = input as any
  if (!source || !Array.isArray(source.fixed) || typeof source.months !== 'object') return null
  const d: any = JSON.parse(JSON.stringify(source))

  if (!d.v) {
    d.fixed.forEach((f: any) => {
      f.kind = /^gasolina$/i.test(f.name) ? 'limite' : 'fixa'
      f.hist = [{ from: '0000-00', amount: +f.amount || 0 }]
      f.from = '0000-00'
      delete f.amount
      if (f.kind === 'limite') f.due = ''
    })
    d.salHist = [{ from: '0000-00', amount: +d.salary || 0 }]
    delete d.salary
    Object.values(d.months).forEach((m: any) => {
      if (m && m.salary != null) {
        m.salOv = m.salary
        delete m.salary
      }
    })
    d.created = Object.keys(d.months).sort()[0] || monthOf(now)
    d.v = 2
  }
  if (d.v < 3) {
    d.goals = []
    d.onboarded = d.fixed.length > 0 || (d.salHist || []).some((h: any) => h.amount > 0)
    d.v = 3
  }

  d.goals = Array.isArray(d.goals) ? d.goals : []
  d.salHist = d.salHist && d.salHist.length ? d.salHist : [{ from: '0000-00', amount: 0 }]
  d.created = d.created || monthOf(now)
  Object.values(d.months).forEach((m: any) => {
    m.paid = m.paid || {}
    m.vars = m.vars || []
    m.extras = m.extras || []
    m.car = m.car || []
    m.uber = m.uber || []
    m.vals = m.vals || {}
  })
  d.imported = Array.isArray(d.imported) ? d.imported : []
  d.since = d.since || now.getTime()
  d.carTodo = Array.isArray(d.carTodo) ? d.carTodo : []
  d.car = d.car || null
  d.goals.forEach((g: any) => (g.deps = g.deps || []))
  return d as AppData
  /* eslint-enable @typescript-eslint/no-explicit-any */
}
