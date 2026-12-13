import type { IsoDate, MonthKey } from './types'

export const MONTHS_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

export const pad = (n: number) => String(n).padStart(2, '0')

/** Posição do mês numa contagem contínua, para somar e subtrair meses. */
export const idx = (k: MonthKey) => +k.slice(0, 4) * 12 + +k.slice(5, 7) - 1

/** Inverso de `idx`. */
export const keyOf = (i: number): MonthKey => `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`

export const short = (k: MonthKey) => `${MONTHS_SHORT[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}`

export const ymd = (d: Date): IsoDate =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const monthOf = (d: Date): MonthKey => ymd(d).slice(0, 7)

export const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

export const monthLong = (k: MonthKey) =>
  new Date(+k.slice(0, 4), +k.slice(5) - 1, 1).toLocaleDateString('pt-BR', { month: 'long' })

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const isIsoDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d)
