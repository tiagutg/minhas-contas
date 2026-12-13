import { describe, expect, it } from 'vitest'
import { fresh, migrate } from './migrate'
import { NOW } from './testing'

const v1 = {
  salary: 1500,
  fixed: [
    { id: 'a', name: 'Internet', due: '10', amount: 99.9 },
    { id: 'b', name: 'Gasolina', due: '5', amount: 200 },
  ],
  months: { '2026-03': { salary: 1800, paid: { a: true } }, '2026-02': {} },
}

describe('migrate', () => {
  it('converte dados da versão 1', () => {
    const d = migrate(v1, NOW)!
    expect(d.v).toBe(3)
    expect(d.salHist).toEqual([{ from: '0000-00', amount: 1500 }])
    expect(d.fixed[0]).toMatchObject({
      kind: 'fixa',
      from: '0000-00',
      hist: [{ from: '0000-00', amount: 99.9 }],
    })
    expect(d.fixed[0]).not.toHaveProperty('amount')
    expect(d.fixed[1]).toMatchObject({ kind: 'limite', due: '' })
    expect(d.months['2026-03']).toMatchObject({
      salOv: 1800,
      paid: { a: true },
      vars: [],
      uber: [],
    })
    expect(d.created).toBe('2026-02')
    expect(d.onboarded).toBe(true)
    expect(d.goals).toEqual([])
  })

  it('converte dados da versão 2', () => {
    const d = migrate(
      { v: 2, salHist: [{ from: '0000-00', amount: 0 }], fixed: [], months: {} },
      NOW,
    )!
    expect(d).toMatchObject({ v: 3, goals: [], onboarded: false, imported: [], car: null })
    expect(d.created).toBe('2026-12')
    expect(d.since).toBe(NOW.getTime())
  })

  it('não altera o objeto recebido', () => {
    const copy = structuredClone(v1)
    migrate(v1, NOW)
    expect(v1).toEqual(copy)
  })

  it('devolve o mesmo JSON para dados já na versão 3', () => {
    const json = JSON.stringify(fresh(NOW))
    expect(JSON.stringify(migrate(JSON.parse(json), NOW))).toBe(json)
  })

  it('recusa o que não é do app', () => {
    expect(migrate(null)).toBeNull()
    expect(migrate({ fixed: 1, months: {} })).toBeNull()
    expect(migrate({ fixed: [] })).toBeNull()
  })
})
