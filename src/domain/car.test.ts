import { describe, expect, it } from 'vitest'
import { carCalc, coverage, kmStats, uberWeeklyGoal } from './car'
import { bill, data, month, NOW } from './testing'
import type { CarLog } from './types'

const gas = (over: Partial<CarLog>): CarLog => ({
  id: 'g',
  type: 'gas',
  amount: 100,
  who: 'eu',
  use: 'uber',
  date: '2026-12-01',
  ...over,
})

describe('carro', () => {
  it('soma os custos que o Uber precisa cobrir', () => {
    const d = data({
      fixed: [bill({ car: true, amount: 700 }), bill({ id: 'x', amount: 50 })],
      months: {
        '2026-12': month({
          uber: [{ id: 'u', amount: 500, date: '2026-12-02' }],
          car: [
            gas({ amount: 100 }),
            gas({ amount: 60, use: 'lazer' }),
            gas({ amount: 80, who: 'ela', use: 'trabalho' }),
            { id: 'm', type: 'manut', amount: 40, who: 'eu', date: '2026-12-03' },
          ],
        }),
      },
    })
    const c = carCalc(d, '2026-12')
    expect(c).toMatchObject({ billsTotal: 700, covered: 840, uber: 500, balance: -340 })
    expect(c.use).toEqual({ uber: 100, lazer: 60, trabalho: 80 })
    expect(coverage(c.uber, c.covered)).toBeCloseTo(500 / 840)
  })

  it('limita a cobertura a 100%', () => {
    expect(coverage(900, 300)).toBe(1)
    expect(coverage(10, 0)).toBe(1)
    expect(coverage(0, 0)).toBe(0)
  })

  it('calcula a meta semanal do Uber', () => {
    // 13/12/2026 é domingo: a semana começou na segunda, dia 7.
    const goal = uberWeeklyGoal(
      -300,
      [
        { id: 'a', amount: 50, date: '2026-12-06' },
        { id: 'b', amount: 70, date: '2026-12-07' },
      ],
      '2026-12',
      NOW,
    )
    expect(goal).toEqual({ perWeek: 100, thisWeek: 70 })
    expect(uberWeeklyGoal(10, [], '2026-12', NOW)).toBeNull()
    expect(uberWeeklyGoal(-10, [], '2027-01', NOW)).toBeNull()
  })

  it('calcula consumo e custo por km', () => {
    const d = data({
      months: {
        '2026-11': month({ car: [gas({ km: 1000, liters: 30, amount: 180 })] }),
        '2026-12': month({ car: [gas({ km: 1400, liters: 40, amount: 240 }), gas({})] }),
      },
    })
    expect(kmStats(d)).toEqual({
      count: 2,
      kmPerLiter: 10,
      costPerKm: 0.6,
      pricePerLiter: 6,
      lastKm: 1400,
    })
    expect(kmStats(data()).lastKm).toBeNull()
  })
})
