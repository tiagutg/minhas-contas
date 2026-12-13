import { describe, expect, it } from 'vitest'
import { capitalize, daysInMonth, idx, isIsoDate, keyOf, monthLong, short, ymd } from './months'

describe('meses', () => {
  it('converte o mês em índice e volta, atravessando o ano', () => {
    expect(keyOf(idx('2026-12') + 1)).toBe('2027-01')
    expect(keyOf(idx('2027-01') - 1)).toBe('2026-12')
    expect(idx('2027-03') - idx('2026-12')).toBe(3)
  })

  it('formata nomes de mês', () => {
    expect(short('2026-12')).toBe('dez/2026')
    expect(capitalize(monthLong('2026-03'))).toBe('Março')
  })

  it('trata datas', () => {
    expect(ymd(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(daysInMonth(2028, 2)).toBe(29)
    expect(isIsoDate('2026-01-05')).toBe(true)
    expect(isIsoDate('05/01/2026')).toBe(false)
  })
})
