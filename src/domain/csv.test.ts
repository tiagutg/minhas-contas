import { describe, expect, it } from 'vitest'
import { buildCSV } from './csv'
import { bill, data, month } from './testing'

describe('planilha do mês', () => {
  const sample = data({
    fixed: [bill({ id: 'net', name: 'Internet "fibra"', due: '10' })],
    months: {
      '2026-12': month({
        paid: { net: true },
        vars: [{ id: 'v', desc: 'Lanche', amount: 12.5, cat: 'Lazer', date: '2026-12-03' }],
        car: [
          { id: 'c', type: 'gas', amount: 50, who: 'ela', use: 'trabalho', date: '2026-12-04' },
        ],
      }),
    },
  })
  const lines = buildCSV(sample, '2026-12').split('\r\n')

  it('começa com o BOM e o mês', () => {
    expect(lines[0]).toBe('\uFEFF"Minhas Contas";"Dezembro de 2026"')
  })

  it('lista contas, gastos e carro com vírgula decimal', () => {
    expect(lines).toContain('"Internet ""fibra""";"Fixa";100,00;"10";"Paga"')
    expect(lines).toContain('"03/12/2026";"Lanche";"Lazer";12,50')
    expect(lines).toContain('"04/12/2026";"Gasolina · Trabalho dela";"Namorada";50,00')
  })

  it('escreve o tipo das contas anuais', () => {
    const annual = data({ fixed: [bill({ name: 'IPVA', kind: 'anual', month: 12 })] })
    expect(buildCSV(annual, '2026-12')).toContain('"IPVA";"Anual"')
  })
})
