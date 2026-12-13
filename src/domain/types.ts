/** Formato dos dados salvos em `minhas-contas-v1` (versão 3). */

/** Mês no formato `AAAA-MM`. */
export type MonthKey = string
/** Data no formato `AAAA-MM-DD`. */
export type IsoDate = string

export type BillKind = 'fixa' | 'parcela' | 'anual' | 'limite'
export type Payer = 'eu' | 'ela'
export type FuelUse = 'trabalho' | 'uber' | 'lazer'

/** Valor que passa a valer a partir de um mês. */
export interface HistoryEntry {
  from: MonthKey
  amount: number
}

export interface Bill {
  id: string
  name: string
  kind: BillKind
  /** Dia do vencimento, ou vazio. */
  due: string
  icon?: string
  car?: boolean
  /** Valor muda todo mês (luz, água). */
  vari?: boolean
  /** Mês do pagamento (1 a 12), só nas contas anuais. */
  month?: number
  from: MonthKey
  /** Primeiro mês em que a conta deixa de existir. */
  until?: MonthKey
  /** Mês da primeira parcela. */
  start?: MonthKey
  /** Total de parcelas. */
  total?: number
  hist: HistoryEntry[]
}

export interface Expense {
  id: string
  desc: string
  amount: number
  /** Nome da categoria ou `lim:<id da conta de limite>`. */
  cat: string
  date: IsoDate
}

export interface Extra {
  id: string
  desc: string
  amount: number
}

export interface CarLog {
  id: string
  type: 'gas' | 'manut' | 'outro'
  amount: number
  who: Payer
  use?: FuelUse
  liters?: number
  km?: number
  desc?: string
  date: IsoDate
}

export interface UberEntry {
  id: string
  amount: number
  km?: number
  date: IsoDate
}

export interface Month {
  paid: Record<string, boolean>
  vars: Expense[]
  extras: Extra[]
  car: CarLog[]
  uber: UberEntry[]
  /** Valor real do mês para contas variáveis. */
  vals: Record<string, number>
  /** Salário só deste mês. */
  salOv?: number
}

export interface Deposit {
  id: string
  /** Negativo quando é uma retirada. */
  amount: number
  date: IsoDate
}

export interface Goal {
  id: string
  name: string
  target: number
  icon?: string
  deps: Deposit[]
}

export interface CarTodo {
  id: string
  name: string
  est: number
}

export interface Car {
  name: string
  partner: string
}

export interface AppData {
  v: 3
  salHist: HistoryEntry[]
  fixed: Bill[]
  months: Record<MonthKey, Month>
  created: MonthKey
  goals: Goal[]
  onboarded: boolean
  /** Chaves dos abastecimentos já importados por código. */
  imported: string[]
  since: number
  carTodo: CarTodo[]
  car: Car | null
  lastBackup?: number
  bkSnooze?: number
}
