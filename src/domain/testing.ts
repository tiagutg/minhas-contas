/** Montagem de dados para os testes. */
import { emptyMonth } from './bills'
import { fresh } from './migrate'
import type { AppData, Bill, Month } from './types'

export const NOW = new Date(2026, 11, 13, 12)

export const bill = (over: Partial<Bill> & { amount?: number } = {}): Bill => {
  const { amount = 100, ...rest } = over
  return {
    id: 'c1',
    name: 'Conta',
    kind: 'fixa',
    due: '',
    from: '2026-01',
    hist: [{ from: '0000-00', amount }],
    ...rest,
  }
}

export const month = (over: Partial<Month> = {}): Month => ({ ...emptyMonth(), ...over })

export const data = (over: Partial<AppData> = {}): AppData => ({
  ...fresh(NOW),
  created: '2026-01',
  ...over,
})
