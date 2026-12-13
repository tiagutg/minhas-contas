import { describe, expect, it } from 'vitest'
import {
  act,
  amt,
  atHist,
  byDue,
  calc,
  categoryName,
  dailyBudget,
  forecast,
  goalSaved,
  installmentNumber,
  leftHistory,
  needsBackup,
  salAt,
  setHist,
  status,
  unpaidBills,
} from './bills'
import { bill, data, month, NOW } from './testing'

const cents = (n: number) => Math.round(n * 100) / 100

describe('histórico de valores', () => {
  const hist = [
    { from: '0000-00', amount: 10 },
    { from: '2026-06', amount: 20 },
  ]

  it('usa o valor vigente no mês', () => {
    expect(atHist(hist, '2026-05')).toBe(10)
    expect(atHist(hist, '2026-09')).toBe(20)
    expect(atHist([], '2026-09')).toBe(0)
  })

  it('substitui o que vale do mês em diante', () => {
    expect(setHist(hist, '2026-03', 15)).toEqual([hist[0], { from: '2026-03', amount: 15 }])
    expect(hist).toHaveLength(2)
  })

  it('dá preferência ao valor informado no mês', () => {
    const d = data({ months: { '2026-12': month({ vals: { c1: 137.4 } }) } })
    expect(amt(d, bill(), '2026-12')).toBe(137.4)
    expect(amt(d, bill(), '2026-11')).toBe(100)
  })

  it('aplica o salário só do mês', () => {
    const d = data({
      salHist: [{ from: '0000-00', amount: 1500 }],
      months: { '2026-12': month({ salOv: 2000 }) },
    })
    expect(salAt(d, '2026-12')).toBe(2000)
    expect(salAt(d, '2027-01')).toBe(1500)
  })
})

describe('act', () => {
  it('conta fixa vale a partir da criação e até o fim', () => {
    const f = bill({ from: '2026-03', until: '2026-06' })
    expect(['2026-02', '2026-03', '2026-05', '2026-06'].map((k) => act(f, k))).toEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it('parcela vale pelo total de meses', () => {
    const f = bill({ kind: 'parcela', start: '2027-01', total: 3 })
    expect(['2026-12', '2027-01', '2027-03', '2027-04'].map((k) => act(f, k))).toEqual([
      false,
      true,
      true,
      false,
    ])
    expect(installmentNumber(f, '2027-03')).toBe(3)
  })

  it('anual vale só no mês do pagamento', () => {
    const f = bill({ kind: 'anual', month: 1, from: '2026-03' })
    expect(['2026-01', '2027-01', '2027-02'].map((k) => act(f, k))).toEqual([false, true, false])
  })
})

describe('calc', () => {
  it('sobra R$ 742,60 em dezembro de 2026', () => {
    const d = data({
      salHist: [{ from: '0000-00', amount: 1500 }],
      fixed: [
        bill({ id: 'seg', name: 'Seguro', amount: 180 }),
        bill({
          id: 'moto',
          name: 'Moto',
          kind: 'parcela',
          start: '2026-01',
          total: 13,
          amount: 740,
        }),
        bill({ id: 'luz', name: 'Luz', vari: true, amount: 120 }),
      ],
      months: {
        '2026-12': month({
          uber: [{ id: 'u', amount: 300, date: '2026-12-02' }],
          vals: { luz: 137.4 },
          paid: { luz: true },
        }),
      },
    })
    const t = calc(d, '2026-12')
    expect(cents(t.left)).toBe(742.6)
    expect(cents(t.paidTotal)).toBe(137.4)
    expect(installmentNumber(d.fixed[1], '2026-12')).toBe(12)
  })

  it('limite pesa o teto ou o gasto, o que for maior', () => {
    const limit = bill({ id: 'g', name: 'Gasolina', kind: 'limite', amount: 200 })
    const spend = (amount: number) =>
      calc(
        data({
          fixed: [limit],
          months: {
            '2026-12': month({
              vars: [{ id: 'v', desc: '', amount, cat: 'lim:g', date: '2026-12-01' }],
            }),
          },
        }),
        '2026-12',
      )
    expect(spend(50).limitTotal).toBe(200)
    expect(spend(250).limitTotal).toBe(250)
    expect(spend(250).otherTotal).toBe(0)
  })

  it('desconta metas e só o que você pagou no carro', () => {
    const d = data({
      goals: [
        {
          id: 'm',
          name: 'Viagem',
          target: 500,
          deps: [
            { id: '1', amount: 100, date: '2026-12-01' },
            { id: '2', amount: -30, date: '2026-12-02' },
            { id: '3', amount: 50, date: '2026-11-01' },
          ],
        },
      ],
      months: {
        '2026-12': month({
          car: [
            { id: 'a', type: 'gas', amount: 40, who: 'eu', date: '2026-12-01' },
            { id: 'b', type: 'gas', amount: 90, who: 'ela', date: '2026-12-01' },
          ],
        }),
      },
    })
    const t = calc(d, '2026-12')
    expect(t).toMatchObject({ saved: 70, carMine: 40, left: -110 })
    expect(goalSaved(d.goals[0])).toBe(120)
  })

  it('não cria meses nos dados', () => {
    const d = data()
    calc(d, '2030-01')
    expect(d.months).toEqual({})
  })
})

describe('status', () => {
  const of = (due: string, k = '2026-12', paid = false) =>
    status(bill({ due }), month({ paid: paid ? { c1: true } : {} }), k, NOW)

  it('classifica o vencimento', () => {
    expect(of('10')?.text).toBe('Atrasada')
    expect(of('13')?.text).toBe('Vence hoje')
    expect(of('14')?.text).toBe('Vence em 1 dia')
    expect(of('16')?.text).toBe('Vence em 3 dias')
    expect(of('17')).toBeNull()
    expect(of('', '2026-11')?.text).toBe('Não paga')
    expect(of('10', '2027-01')).toBeNull()
    expect(of('10', '2026-12', true)?.text).toBe('Paga')
  })

  it('ignora limites', () => {
    expect(status(bill({ kind: 'limite' }), month(), '2026-12', NOW)).toBeNull()
  })

  it('ordena pendências por urgência e vencimento', () => {
    const d = data({
      fixed: [
        bill({ id: 'a', name: 'Sem dia' }),
        bill({ id: 'b', name: 'Longe', due: '28' }),
        bill({ id: 'c', name: 'Atrasada', due: '2' }),
        bill({ id: 'd', name: 'Hoje', due: '13' }),
      ],
    })
    expect(unpaidBills(d, '2026-12', NOW).map((f) => f.id)).toEqual(['c', 'd', 'b', 'a'])
    expect([...d.fixed].sort(byDue).map((f) => f.id)).toEqual(['c', 'd', 'b', 'a'])
  })
})

describe('resumo', () => {
  const d = data({
    salHist: [{ from: '0000-00', amount: 3100 }],
    created: '2026-10',
    fixed: [
      bill({ id: 'p', name: 'Moto', kind: 'parcela', start: '2027-01', total: 2, amount: 700 }),
      bill({ id: 'i', name: 'IPVA', kind: 'anual', month: 1, amount: 900 }),
    ],
  })

  it('divide a sobra pelos dias que faltam', () => {
    const totals = calc(d, '2026-12')
    expect(dailyBudget(totals, '2026-12', NOW)).toEqual({ type: 'current', perDay: 3100 / 19 })
    expect(dailyBudget(calc(data(), '2026-12'), '2026-12', NOW)).toEqual({ type: 'no-income' })
  })

  it('prevê os próximos meses', () => {
    const rows = forecast(d, '2026-12')
    expect(rows).toHaveLength(6)
    expect(rows[0]).toEqual({
      month: '2027-01',
      left: 1500,
      changes: [
        { type: 'starts', name: 'Moto' },
        { type: 'annual', name: 'IPVA', amount: 900 },
      ],
    })
    expect(rows[1].changes).toEqual([{ type: 'last', name: 'Moto' }])
    expect(rows[2].changes).toEqual([{ type: 'ended', name: 'Moto' }])
  })

  it('monta o histórico desde a criação', () => {
    expect(leftHistory(d, '2026-12').map((r) => r.month)).toEqual(['2026-10', '2026-11', '2026-12'])
  })

  it('nomeia categorias de limite', () => {
    expect(categoryName(d, 'lim:p')).toBe('Moto')
    expect(categoryName(d, 'lim:x')).toBe('Outros')
    expect(categoryName(d, 'Lazer')).toBe('Lazer')
  })

  it('lembra do backup depois de uma semana', () => {
    const old = NOW.getTime() - 10 * 864e5
    expect(needsBackup({ ...d, since: old }, NOW.getTime())).toBe(true)
    expect(needsBackup({ ...d, since: old, lastBackup: NOW.getTime() }, NOW.getTime())).toBe(false)
    expect(needsBackup(data({ since: old }), NOW.getTime())).toBe(false)
  })
})
