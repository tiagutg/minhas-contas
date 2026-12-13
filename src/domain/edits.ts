/**
 * As mudanças que os formulários fazem. Cada função valida o que foi digitado e
 * devolve uma mensagem de erro ou a alteração a aplicar numa cópia dos dados.
 */
import { act, amt, categoryName, ensureMonth, goalSaved, setHist } from './bills'
import { brl, parseAmount, parseInteger, parseKm } from './format'
import { migrate } from './migrate'
import { idx, isIsoDate, keyOf, monthOf, short, ymd } from './months'
import { importRefuels, newId } from './share'
import type { AppData, Bill, BillKind, CarLog, FuelUse, IsoDate, MonthKey, Payer } from './types'

export type Edit = { error: string } | { message: string; apply: (draft: AppData) => void }

const fail = (error: string): Edit => ({ error })
const edit = (message: string, apply: (draft: AppData) => void): Edit => ({ message, apply })

const validDay = (day: string) => !day || (parseInteger(day) >= 1 && parseInteger(day) <= 31)

/** Data sugerida num formulário: hoje, ou o dia 1 de outro mês. */
export const defaultDate = (month: MonthKey, now = new Date()): IsoDate =>
  month === monthOf(now) ? ymd(now) : `${month}-01`

/* ---------- Gastos ---------- */

export interface ExpenseInput {
  id?: string
  /** Mês em que o gasto estava antes da edição. */
  month: MonthKey
  amount: string
  cat: string
  desc: string
  date: IsoDate
}

export function saveExpense(data: AppData, input: ExpenseInput): Edit {
  const amount = parseAmount(input.amount)
  const { id, cat, date } = input
  if (!(amount > 0)) return fail('Digite o valor do gasto.')
  if (!isIsoDate(date)) return fail('Escolha a data.')
  const desc = input.desc.trim() || categoryName(data, cat)
  return edit(id ? 'Gasto atualizado' : `Gasto de ${brl(amount)} lançado`, (d) => {
    const source = ensureMonth(d, input.month)
    source.vars = source.vars.filter((x) => x.id !== id)
    ensureMonth(d, date.slice(0, 7)).vars.push({ id: id || newId(), desc, amount, cat, date })
  })
}

export const deleteExpense = (id: string, month: MonthKey) =>
  edit('Gasto excluído', (d) => {
    const m = ensureMonth(d, month)
    m.vars = m.vars.filter((x) => x.id !== id)
  })

/* ---------- Contas ---------- */

export interface BillInput {
  id?: string
  name: string
  kind: BillKind
  amount: string
  due: string
  icon: string
  car: boolean
  vari: boolean
  /** Mês do pagamento anual (1 a 12). */
  annualMonth: number
  start: MonthKey
  total: string
}

export function saveBill(k: MonthKey, input: BillInput): Edit {
  const name = input.name.trim()
  const { id, kind, icon, car } = input
  const amount = parseAmount(input.amount)
  const due = kind === 'limite' ? '' : input.due.trim()
  const month = kind === 'anual' ? input.annualMonth : undefined
  const vari = kind === 'fixa' && input.vari
  if (!name) return fail('Digite o nome da conta.')
  if (!(amount >= 0)) return fail('Digite o valor.')
  if (!validDay(due)) return fail('O dia deve ser de 1 a 31.')

  let start: MonthKey | undefined
  let total: number | undefined
  if (kind === 'parcela') {
    total = parseInteger(input.total)
    start = input.start
    if (!(total >= 1 && total <= 480)) return fail('Digite o total de parcelas.')
    if (!id && keyOf(idx(start) + total - 1) < k)
      return fail('Essas parcelas já terminaram antes deste mês.')
  }

  return edit(id ? 'Conta atualizada' : `${name} adicionada`, (d) => {
    const bill = d.fixed.find((f) => f.id === id)
    if (!bill) {
      const hist = [{ from: '0000-00', amount }]
      const created: Bill = { id: newId(), name, kind, due, icon, car, month, vari, from: k, hist }
      d.fixed.push({ ...created, start, total })
      return
    }
    Object.assign(bill, { name, kind, due, icon, car, month, vari })
    if (amt(d, bill, k) !== amount) bill.hist = setHist(bill.hist, k, amount)
    if (kind === 'parcela') Object.assign(bill, { start, total })
    else if (bill.from > k) bill.from = k
  })
}

/** Exclui do mês `k` em diante; os meses anteriores continuam como estavam. */
export function deleteBill(data: AppData, k: MonthKey, id: string): Edit {
  const name = data.fixed.find((f) => f.id === id)?.name ?? 'Conta'
  return edit(`${name} excluída a partir de ${short(k)}`, (d) => {
    const bill = d.fixed.find((f) => f.id === id)
    if (!bill) return
    const first = bill.kind === 'parcela' ? bill.start! : bill.from
    if (first >= k) d.fixed = d.fixed.filter((x) => x.id !== id)
    else bill.until = k
    Object.entries(d.months).forEach(([key, m]) => {
      if (key >= k) delete m.paid[id]
    })
  })
}

/** Marca ou desmarca o pagamento de uma conta no mês. */
export function togglePaid(data: AppData, k: MonthKey, id: string): Edit {
  const bill = data.fixed.find((f) => f.id === id)
  if (!bill || !act(bill, k)) return fail('Conta não encontrada.')
  const wasPaid = !!data.months[k]?.paid[id]
  const message = wasPaid ? `${bill.name} voltou para a pagar` : `${bill.name} marcada como paga`
  return edit(message, (d) => {
    const m = ensureMonth(d, k)
    if (wasPaid) delete m.paid[id]
    else m.paid[id] = true
  })
}

/** Paga uma conta variável informando quanto veio neste mês. */
export function payVariable(data: AppData, k: MonthKey, id: string, value: string): Edit {
  const amount = parseAmount(value)
  if (!(amount >= 0)) return fail('Digite o valor.')
  const name = data.fixed.find((f) => f.id === id)?.name ?? 'Conta'
  return edit(`${name} paga: ${brl(amount)}`, (d) => {
    const m = ensureMonth(d, k)
    m.vals[id] = amount
    m.paid[id] = true
  })
}

/* ---------- Renda ---------- */

export function saveExtra(k: MonthKey, input: { id?: string; desc: string; amount: string }): Edit {
  const desc = input.desc.trim() || 'Renda extra'
  const amount = parseAmount(input.amount)
  if (!(amount > 0)) return fail('Digite o valor.')
  const { id } = input
  return edit(id ? 'Renda atualizada' : `Renda de ${brl(amount)} adicionada`, (d) => {
    const m = ensureMonth(d, k)
    const extra = m.extras.find((e) => e.id === id)
    if (extra) Object.assign(extra, { desc, amount })
    else m.extras.push({ id: newId(), desc, amount })
  })
}

export const deleteExtra = (id: string, k: MonthKey) =>
  edit('Renda excluída', (d) => {
    const m = ensureMonth(d, k)
    m.extras = m.extras.filter((e) => e.id !== id)
  })

export function saveSalary(k: MonthKey, value: string, onlyThisMonth: boolean): Edit {
  const amount = parseAmount(value)
  if (!(amount >= 0)) return fail('Digite o valor.')
  return edit('Salário atualizado', (d) => {
    const m = ensureMonth(d, k)
    if (onlyThisMonth) {
      m.salOv = amount
    } else {
      delete m.salOv
      d.salHist = setHist(d.salHist, k, amount)
    }
  })
}

/* ---------- Metas ---------- */

export interface GoalInput {
  id?: string
  name: string
  target: string
  icon: string
}

export function saveGoal(input: GoalInput): Edit {
  const name = input.name.trim()
  const target = parseAmount(input.target)
  const { id, icon } = input
  if (!name) return fail('Digite o nome da meta.')
  if (!(target > 0)) return fail('Digite quanto quer juntar.')
  return edit(id ? 'Meta atualizada' : `Meta ${name} criada`, (d) => {
    const goal = d.goals.find((g) => g.id === id)
    if (goal) Object.assign(goal, { name, target, icon })
    else d.goals.push({ id: newId(), name, target, icon, deps: [] })
  })
}

export const deleteGoal = (id: string) =>
  edit('Meta excluída', (d) => {
    d.goals = d.goals.filter((g) => g.id !== id)
  })

export function deposit(
  data: AppData,
  k: MonthKey,
  input: { goal: string; amount: string; withdraw: boolean },
  now = new Date(),
): Edit {
  const amount = parseAmount(input.amount)
  const goal = data.goals.find((g) => g.id === input.goal)
  if (!(amount > 0) || !goal) return fail('Digite o valor.')
  if (input.withdraw && amount > goalSaved(goal) + 0.001)
    return fail(`A meta tem só ${brl(goalSaved(goal))}.`)
  const message = input.withdraw
    ? `${brl(amount)} retirados de ${goal.name}`
    : `${brl(amount)} guardados em ${goal.name}`
  return edit(message, (d) => {
    d.goals
      .find((g) => g.id === goal.id)!
      .deps.push({
        id: newId(),
        amount: input.withdraw ? -amount : amount,
        date: defaultDate(k, now),
      })
  })
}

/* ---------- Carro ---------- */

export interface RefuelInput {
  id?: string
  month: MonthKey
  amount: string
  who: Payer
  use: FuelUse
  liters: string
  km: string
  date: IsoDate
}

/** Tira o lançamento do mês de origem e coloca no mês da nova data. */
function moveCarLog(d: AppData, from: MonthKey, id: string | undefined, log: CarLog) {
  const source = ensureMonth(d, from)
  source.car = source.car.filter((e) => e.id !== id)
  ensureMonth(d, log.date.slice(0, 7)).car.push(log)
}

export function saveRefuel(input: RefuelInput): Edit {
  const amount = parseAmount(input.amount)
  const liters = input.liters.trim() ? parseAmount(input.liters) : 0
  const { id, who, use, date } = input
  if (!(amount > 0)) return fail('Digite o valor.')
  if (!isIsoDate(date)) return fail('Escolha a data.')
  if (!(liters >= 0)) return fail('Litros inválido.')
  const km = parseKm(input.km)
  const message = id ? 'Abastecimento atualizado' : `Abastecimento de ${brl(amount)} lançado`
  return edit(message, (d) =>
    moveCarLog(d, input.month, id, {
      id: id || newId(),
      type: 'gas',
      amount,
      who,
      use,
      liters,
      km,
      date,
    }),
  )
}

export interface MaintenanceInput {
  id?: string
  month: MonthKey
  amount: string
  type: 'manut' | 'outro'
  desc: string
  who: Payer
  km: string
  date: IsoDate
  /** Pendência que este gasto resolve. */
  todo?: string
}

export function saveMaintenance(input: MaintenanceInput): Edit {
  const amount = parseAmount(input.amount)
  const { id, type, who, date, todo } = input
  const desc = input.desc.trim() || (type === 'manut' ? 'Manutenção' : 'Outros')
  if (!(amount > 0)) return fail('Digite o valor.')
  if (!isIsoDate(date)) return fail('Escolha a data.')
  return edit(id ? 'Gasto do carro atualizado' : `${desc} lançado`, (d) => {
    const km = parseKm(input.km)
    moveCarLog(d, input.month, id, { id: id || newId(), type, amount, desc, who, km, date })
    if (todo) d.carTodo = d.carTodo.filter((t) => t.id !== todo)
  })
}

export const deleteCarLog = (id: string, month: MonthKey, message: string) =>
  edit(message, (d) => {
    const m = ensureMonth(d, month)
    m.car = m.car.filter((e) => e.id !== id)
  })

export function saveUber(input: {
  id?: string
  month: MonthKey
  amount: string
  km: string
  date: IsoDate
}): Edit {
  const amount = parseAmount(input.amount)
  const { id, date } = input
  if (!(amount > 0)) return fail('Digite o valor.')
  if (!isIsoDate(date)) return fail('Escolha a data.')
  return edit(id ? 'Ganho atualizado' : `Ganho de ${brl(amount)} lançado`, (d) => {
    const source = ensureMonth(d, input.month)
    source.uber = source.uber.filter((e) => e.id !== id)
    const km = parseKm(input.km)
    ensureMonth(d, date.slice(0, 7)).uber.push({ id: id || newId(), amount, km, date })
  })
}

export const deleteUber = (id: string, month: MonthKey) =>
  edit('Ganho excluído', (d) => {
    const m = ensureMonth(d, month)
    m.uber = m.uber.filter((e) => e.id !== id)
  })

export function saveTodo(input: { id?: string; name: string; est: string }): Edit {
  const name = input.name.trim()
  const est = input.est.trim() ? parseAmount(input.est) : 0
  const { id } = input
  if (!name) return fail('Digite o que precisa fazer.')
  if (!(est >= 0)) return fail('Valor inválido.')
  return edit(id ? 'Pendência atualizada' : `${name} adicionado às pendências`, (d) => {
    const todo = d.carTodo.find((t) => t.id === id)
    if (todo) Object.assign(todo, { name, est })
    else d.carTodo.push({ id: newId(), name, est })
  })
}

export const deleteTodo = (id: string) =>
  edit('Pendência excluída', (d) => {
    d.carTodo = d.carTodo.filter((t) => t.id !== id)
  })

export interface CarSettingsInput {
  name: string
  partner: string
  /* Só na primeira configuração. */
  payment: string
  paymentDay: string
  paymentStart: MonthKey
  paymentTotal: string
  insurance: string
  insuranceDay: string
}

export function saveCarSettings(data: AppData, k: MonthKey, input: CarSettingsInput): Edit {
  const first = !data.car
  const name = input.name.trim() || 'Meu carro'
  const partner = input.partner.trim() || 'Namorada'
  const bills: Bill[] = []
  const base = (amount: number) => ({
    id: newId(),
    car: true,
    from: k,
    hist: [{ from: '0000-00', amount }],
  })

  if (first && input.payment.trim()) {
    const amount = parseAmount(input.payment)
    const total = parseInteger(input.paymentTotal)
    const due = input.paymentDay.trim()
    if (!(amount > 0)) return fail('Valor da parcela inválido.')
    if (!(total >= 1 && total <= 480)) return fail('Preencha o total de parcelas.')
    if (!validDay(due)) return fail('O dia deve ser de 1 a 31.')
    const start = input.paymentStart
    bills.push({
      ...base(amount),
      name: 'Parcela do carro',
      kind: 'parcela',
      due,
      icon: 'car',
      start,
      total,
    })
  }
  if (first && input.insurance.trim()) {
    const amount = parseAmount(input.insurance)
    const due = input.insuranceDay.trim()
    if (!(amount > 0)) return fail('Valor do seguro inválido.')
    if (!validDay(due)) return fail('O dia deve ser de 1 a 31.')
    bills.push({ ...base(amount), name: 'Seguro do carro', kind: 'fixa', due, icon: 'shield' })
  }

  return edit(first ? 'Carro configurado' : 'Dados do carro salvos', (d) => {
    d.fixed.push(...bills)
    d.car = { name, partner }
  })
}

export function pasteRefuels(data: AppData, text: string): Edit {
  const { data: next, added, duplicates } = importRefuels(data, text)
  if (!added)
    return fail(
      duplicates ? 'Esse abastecimento já foi lançado.' : 'Não achei nenhum código na mensagem.',
    )
  const count = `${added} ${added === 1 ? 'abastecimento lançado' : 'abastecimentos lançados'}`
  return edit(count + (duplicates ? ', repetidos ignorados' : ''), (d) => {
    d.months = next.months
    d.imported = next.imported
  })
}

/* ---------- Primeira abertura ---------- */

export function setInitialSalary(value: string) {
  const amount = parseAmount(value)
  return (d: AppData) => {
    if (amount >= 0) d.salHist = [{ from: '0000-00', amount }]
  }
}

/** Contas digitadas nas boas-vindas; linhas totalmente vazias são ignoradas. */
export function addInitialBills(k: MonthKey, rows: { name: string; amount: string }[]): Edit {
  const bills: Bill[] = []
  for (const row of rows) {
    const name = row.name.trim()
    const amount = parseAmount(row.amount)
    if (!name && !row.amount.trim()) continue
    if (!name || !(amount >= 0))
      return fail('Preencha o nome e o valor de cada conta, ou apague a linha.')
    bills.push({
      id: newId(),
      name,
      kind: /gasolina/i.test(name) ? 'limite' : 'fixa',
      due: '',
      icon: '',
      from: k,
      hist: [{ from: '0000-00', amount }],
    })
  }
  return edit('', (d) => {
    d.fixed.push(...bills)
  })
}

/* ---------- Backup ---------- */

/** Substitui todos os dados pelos do backup. */
export function restoreBackup(text: string): Edit {
  if (!text.trim()) return { error: 'Escolha um arquivo ou cole o texto do backup.' }
  let restored: AppData | null = null
  try {
    restored = migrate(JSON.parse(text))
  } catch {
    // Texto que não é JSON: tratado abaixo.
  }
  if (!restored) return { error: 'Esse backup não é válido.' }
  const next: AppData = { ...restored, onboarded: true }
  return {
    message: 'Backup restaurado',
    apply: (draft) => {
      Object.keys(draft).forEach((key) => delete draft[key as keyof AppData])
      Object.assign(draft, next)
    },
  }
}
