import { describe, expect, it } from 'vitest'
import { decodeRefuel, encodeRefuel, importRefuels, refuelMessage } from './share'
import type { SharedRefuel } from './share'
import { data } from './testing'

const refuel: SharedRefuel = { i: 'abc', a: 50.5, u: 'trabalho', l: 8, k: 72500, d: '2026-12-01' }

describe('código MC1', () => {
  it('codifica e decodifica, inclusive acentos', () => {
    const odd = { ...refuel, i: 'ção ✓' }
    expect(decodeRefuel(encodeRefuel(odd).slice(4))).toEqual(odd)
    expect(encodeRefuel(odd)).toMatch(/^MC1\.[A-Za-z0-9_-]+$/)
  })

  it('importa a mensagem como gasolina paga por ela', () => {
    const before = data()
    const r = importRefuels(before, refuelMessage(refuel), () => 'novo')
    expect(r).toMatchObject({ added: 1, duplicates: 0 })
    expect(r.data.months['2026-12'].car).toEqual([
      {
        id: 'novo',
        type: 'gas',
        amount: 50.5,
        who: 'ela',
        use: 'trabalho',
        liters: 8,
        km: 72500,
        date: '2026-12-01',
      },
    ])
    expect(before.months).toEqual({})
  })

  it('ignora repetidos e códigos inválidos', () => {
    const first = importRefuels(data(), refuelMessage(refuel))
    const again = importRefuels(first.data, `${refuelMessage(refuel)} MC1.lixo`)
    expect(again).toMatchObject({ added: 0, duplicates: 1 })
  })
})
