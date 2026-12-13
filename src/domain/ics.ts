import { amt } from './bills'
import { brl } from './format'
import { daysInMonth, idx, keyOf, monthOf, pad } from './months'
import type { AppData } from './types'

/** `prev`: avisa às 9h do dia anterior. `same`: às 9h do dia. */
export type AlertTime = 'prev' | 'same'

// O `;` não é escapado, igual ao app antigo.
const escapeText = (x: string) =>
  x.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/\n/g, '\\n')

const icsDate = (y: number, m: number, d: number) => `${y}${pad(m)}${pad(d)}`

/** Arquivo de calendário com um evento recorrente por conta com vencimento. */
export function buildICS(data: AppData, alert: AlertTime, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const current = monthOf(now)
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const today = now.getDate()
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Minhas Contas//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Minhas Contas',
  ]

  data.fixed
    .filter((f) => !f.until && f.kind !== 'limite' && +f.due > 0)
    .forEach((f) => {
      const day = +f.due
      // Depois do dia 28, repete no último dia do mês.
      const byMonthDay = day > 28 ? '-1' : String(day)
      const occurrence = (y: number, m: number) => Math.min(day, daysInMonth(y, m))
      let y: number
      let m: number
      let rule: string

      if (f.kind === 'anual') {
        y = year
        m = +f.month!
        if (m < month || (m === month && occurrence(y, m) < today)) y++
        rule = `FREQ=YEARLY;BYMONTH=${m};BYMONTHDAY=${byMonthDay}`
      } else if (f.kind === 'parcela') {
        let first = f.start! > current ? f.start! : current
        if (first === current && occurrence(+first.slice(0, 4), +first.slice(5, 7)) < today)
          first = keyOf(idx(first) + 1)
        const count = f.total! - (idx(first) - idx(f.start!))
        if (count <= 0) return
        y = +first.slice(0, 4)
        m = +first.slice(5, 7)
        rule = `FREQ=MONTHLY;COUNT=${count};BYMONTHDAY=${byMonthDay}`
      } else {
        y = year
        m = month
        if (occurrence(y, m) < today) {
          m++
          if (m > 12) {
            m = 1
            y++
          }
        }
        rule = `FREQ=MONTHLY;BYMONTHDAY=${byMonthDay}`
      }

      const d = occurrence(y, m)
      const end = new Date(y, m - 1, d + 1)
      const amount = amt(data, f, `${y}-${pad(m)}`)
      lines.push(
        'BEGIN:VEVENT',
        `UID:${f.id}@minhas-contas`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${icsDate(y, m, d)}`,
        `DTEND;VALUE=DATE:${icsDate(end.getFullYear(), end.getMonth() + 1, end.getDate())}`,
        `RRULE:${rule}`,
        `SUMMARY:${escapeText(`Pagar ${f.name} (${brl(amount)})`)}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeText(`Vence ${f.name}`)}`,
        `TRIGGER:${alert === 'same' ? 'PT9H' : '-PT15H'}`,
        'END:VALARM',
        'END:VEVENT',
      )
    })

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}
