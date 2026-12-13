import { describe, expect, it } from 'vitest'
import { brl, parseAmount, parseInteger, parseKm, sum, toInput } from './format'

describe('formatos', () => {
  it('lê valores digitados', () => {
    expect(parseAmount('R$ 1.234,56')).toBe(1234.56)
    expect(parseAmount('137.4')).toBe(137.4)
    expect(parseAmount('10,999')).toBe(11)
    expect(parseAmount('')).toBeNaN()
    expect(parseAmount('abc')).toBeNaN()
  })

  it('lê inteiros e km', () => {
    expect(parseInteger(' 12 ')).toBe(12)
    expect(parseInteger('1.5')).toBeNaN()
    expect(parseKm('72.500 km')).toBe(72500)
    expect(parseKm('')).toBe(0)
  })

  it('escreve valores', () => {
    expect(brl(742.6).replace(/\s/g, ' ')).toBe('R$ 742,60')
    expect(toInput(1500)).toBe('1500,00')
    expect(sum([{ amount: 1 }, { amount: 2.5 }])).toBe(3.5)
  })
})
