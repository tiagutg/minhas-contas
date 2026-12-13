import { describe, expect, it } from 'vitest'
import { buildICS } from './ics'
import { bill, data, NOW } from './testing'

const ics = (over: Parameters<typeof bill>[0]) =>
  buildICS(data({ fixed: [bill(over)] }), 'prev', NOW)

describe('buildICS', () => {
  it('escapa ponto e vírgula no nome', () => {
    const file = ics({ name: 'Luz; água', due: '10' })
    expect(file).toContain('SUMMARY:Pagar Luz\\; água')
  })

  it('começa no próximo vencimento', () => {
    const file = ics({ name: 'Internet, casa', due: '10' })
    expect(file).toContain('DTSTART;VALUE=DATE:20270110')
    expect(file).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=10')
    expect(file).toContain('SUMMARY:Pagar Internet\\, casa')
    expect(file).toContain('TRIGGER:-PT15H')
  })

  it('usa o último dia do mês depois do dia 28', () => {
    expect(ics({ due: '31' })).toContain('BYMONTHDAY=-1')
  })

  it('conta só as parcelas que faltam', () => {
    const file = ics({ kind: 'parcela', start: '2026-10', total: 5, due: '20' })
    expect(file).toContain('RRULE:FREQ=MONTHLY;COUNT=3;BYMONTHDAY=20')
  })

  it('repete a conta anual uma vez por ano', () => {
    const file = ics({ kind: 'anual', month: 3, due: '5' })
    expect(file).toContain('DTSTART;VALUE=DATE:20270305')
    expect(file).toContain('RRULE:FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=5')
  })

  it('ignora limites, contas sem dia e contas excluídas', () => {
    expect(ics({ kind: 'limite', due: '10' })).not.toContain('VEVENT')
    expect(ics({ due: '' })).not.toContain('VEVENT')
    expect(ics({ due: '10', until: '2026-12' })).not.toContain('VEVENT')
  })
})
