/**
 * Compara o domínio com as funções do app antigo, executando os trechos de
 * `legacy/index.html` sobre os mesmos dados. Pode ser apagado junto com `legacy/`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import html from '../../legacy/index.html?raw'
import { act, amt, calc, forecast, status } from './bills'
import { carCalc, kmStats } from './car'
import { brl } from './format'
import { buildICS } from './ics'
import { migrate } from './migrate'
import { capitalize, idx, keyOf, monthLong } from './months'
import { importRefuels, refuelMessage, type SharedRefuel } from './share'
import { bill, data, month, NOW } from './testing'
import type { AppData, Bill, CarLog, Month } from './types'

function between(start: string, end: string) {
  const a = html.indexOf(start)
  const b = html.indexOf(end, a)
  if (a < 0 || b < 0) throw new Error(`Trecho não encontrado: ${start}`)
  return html.slice(a, b)
}

function loadLegacy() {
  const source = [
    between('const MS=', 'const $='),
    between('const uid=', 'const IC={'),
    between('function migrate(d)', 'const fresh='),
    'let S, K, onSave;',
    between('const mon=k=>', 'const tick='),
    between('const USE=', 'function renderCar()'),
    between('function renderFc()', 'function payVarDlg'),
    between('const okDate=', 'const kmVal='),
    between('const b64e=', 'function pfRender'),
    between('function pasteDlg()', 'function icsDlg'),
    between('function buildICS', 'function download'),
  ].join('\n')

  const forecastBox = { innerHTML: '' }
  const field = { value: '' }
  const factory = new Function(
    '$',
    'fv',
    'fail',
    `${source}
    const open = (title, body, save) => { onSave = save };
    return {
      use(d, k) { S = d; K = k }, data: () => S,
      migrate, act, amt, calc, status, carCalc, kmStats, buildICS, renderFc,
      paste() { pasteDlg(); return onSave() },
    }`,
  )
  const api = factory(
    () => forecastBox,
    () => field,
    (message: string) => message,
  )
  return { ...api, forecastBox, field }
}

/** Gerador com semente, para as falhas se repetirem iguais. */
function random(seed: number) {
  let s = seed
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647
  const int = (n: number) => Math.floor(next() * n)
  const pick = <T>(list: readonly T[]) => list[int(list.length)]
  const money = () => int(100000) / 100
  return { next, int, pick, money }
}

function randomData(seed: number): AppData {
  const r = random(seed)
  const monthKey = () => keyOf(idx('2026-06') + r.int(14))
  const day = (k: string) => `${k}-${String(1 + r.int(28)).padStart(2, '0')}`

  const fixed: Bill[] = Array.from({ length: 2 + r.int(8) }, (_, n) => {
    const kind = r.pick(['fixa', 'parcela', 'anual', 'limite'] as const)
    return bill({
      id: `c${n}`,
      name: `Conta ${n}`,
      kind,
      amount: r.money(),
      due: kind === 'limite' ? '' : r.pick(['', '1', '12', '13', '14', '16', '29', '31']),
      car: r.next() < 0.3,
      from: monthKey(),
      until: r.next() < 0.15 ? monthKey() : undefined,
      start: kind === 'parcela' ? monthKey() : undefined,
      total: kind === 'parcela' ? 1 + r.int(24) : undefined,
      month: kind === 'anual' ? 1 + r.int(12) : undefined,
    })
  })

  const months: Record<string, Month> = {}
  for (let i = 0; i < 6; i++) {
    const k = monthKey()
    const car: CarLog[] = Array.from({ length: r.int(5) }, (_, n) => ({
      id: `l${i}${n}`,
      type: r.pick(['gas', 'gas', 'manut', 'outro'] as const),
      amount: r.money(),
      who: r.pick(['eu', 'ela'] as const),
      use: r.pick(['trabalho', 'uber', 'lazer'] as const),
      liters: r.pick([0, 10 + r.int(30)]),
      km: r.pick([0, 70000 + r.int(5000)]),
      date: day(k),
    }))
    months[k] = month({
      paid: Object.fromEntries(fixed.filter(() => r.next() < 0.4).map((f) => [f.id, true])),
      vals: r.next() < 0.3 ? { c0: r.money() } : {},
      vars: Array.from({ length: r.int(6) }, (_, n) => ({
        id: `v${i}${n}`,
        desc: 'gasto',
        amount: r.money(),
        cat: r.pick(['Lazer', 'Casa', `lim:c${r.int(4)}`]),
        date: day(k),
      })),
      extras: r.next() < 0.3 ? [{ id: 'e', desc: 'extra', amount: r.money() }] : [],
      uber: Array.from({ length: r.int(3) }, (_, n) => ({
        id: `u${i}${n}`,
        amount: r.money(),
        date: day(k),
      })),
      car,
      salOv: r.next() < 0.15 ? r.money() : undefined,
    })
  }

  return data({
    fixed,
    months,
    salHist: [
      { from: '0000-00', amount: r.money() * 5 },
      { from: monthKey(), amount: r.money() * 5 },
    ],
    goals: [
      {
        id: 'm',
        name: 'Meta',
        target: 1000,
        deps: [
          { id: 'd1', amount: r.money(), date: day(monthKey()) },
          { id: 'd2', amount: -r.money(), date: day(monthKey()) },
        ],
      },
    ],
  })
}

const SEEDS = Array.from({ length: 150 }, (_, n) => n + 1)

describe('paridade com o app antigo', () => {
  let legacy: ReturnType<typeof loadLegacy>

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    legacy = loadLegacy()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each(SEEDS)('cálculos iguais (semente %i)', (seed) => {
    const d = randomData(seed)
    for (let i = 0; i < 14; i++) {
      const k = keyOf(idx('2026-06') + i)
      legacy.use(d, k)
      const old = legacy.calc(k)
      const now = calc(d, k)
      expect([
        now.fixedTotal,
        now.limitTotal,
        now.otherTotal,
        now.paidTotal,
        now.salary,
        now.extras,
        now.uber,
        now.carMine,
        now.income,
        now.saved,
        now.left,
        now.spent,
        now.items,
      ]).toEqual([
        old.fx,
        old.lim,
        old.other,
        old.pd,
        old.sl,
        old.ex,
        old.ub,
        old.carMine,
        old.inc,
        old.saved,
        old.left,
        old.spent,
        old.items,
      ])

      for (const f of d.fixed) {
        expect(act(f, k)).toBe(!!legacy.act(f, k))
        expect(amt(d, f, k)).toBe(legacy.amt(f, k))
        const before = legacy.status(f, now.month, k)
        const after = status(f, now.month, k)
        expect(after && [after.text, after.order]).toEqual(before && [before.t, before.o])
      }

      const oldCar = legacy.carCalc(k)
      const car = carCalc(d, k)
      expect([car.billsTotal, car.covered, car.balance, car.use]).toEqual([
        oldCar.billsTot,
        oldCar.covered,
        oldCar.saldo,
        oldCar.use,
      ])
    }
  })

  it.each(SEEDS)('previsão, consumo e calendário iguais (semente %i)', (seed) => {
    const d = randomData(seed)
    legacy.use(d, '2026-12')

    legacy.renderFc()
    const words = { starts: 'começa', last: 'última parcela de', ended: 'sem' }
    const rows = forecast(d, '2026-12').map(({ month: k, left, changes }) => {
      const text = changes
        .map((c) =>
          c.type === 'annual' ? `${c.name} ${brl(c.amount)}` : `${words[c.type]} ${c.name}`,
        )
        .join(' · ')
      const value = `${left < 0 ? '-' : ''}${brl(Math.abs(left))}`
      return `<div class="fc"><div><b>${capitalize(monthLong(k))}</b>${text ? `<small>${text}</small>` : ''}</div><span class="${left < 0 ? 'neg' : ''}">${value}</span></div>`
    })
    expect(rows.join('')).toBe(legacy.forecastBox.innerHTML)

    const old = legacy.kmStats()
    expect(kmStats(d)).toEqual({
      count: old.n,
      kmPerLiter: old.kml,
      costPerKm: old.cpk,
      pricePerLiter: old.ppl,
      lastKm: old.last,
    })

    for (const alert of ['prev', 'same'] as const)
      expect(buildICS(d, alert)).toBe(legacy.buildICS(alert))
  })

  it('migra as versões 1 e 2 do mesmo jeito', () => {
    const old = [
      {
        salary: 1500,
        fixed: [{ id: 'a', name: 'Gasolina', due: '5', amount: 200 }],
        months: { '2026-03': { salary: 1800 } },
      },
      { v: 2, fixed: [], months: { '2026-01': {} } },
    ]
    for (const input of old)
      expect(JSON.stringify(migrate(input))).toBe(
        JSON.stringify(legacy.migrate(structuredClone(input))),
      )
  })

  it('o app antigo lê o código novo e os dois importam igual', () => {
    const refuel: SharedRefuel = { i: 'abc', a: 50.5, u: 'lazer', l: 8, k: 72500, d: '2026-12-01' }
    const text = refuelMessage(refuel)
    const empty = data({ months: { '2026-12': month() } })

    legacy.use(structuredClone(empty), '2026-12')
    legacy.field.value = text
    expect(legacy.paste()).toBe('1 abastecimento lançado')

    const withoutIds = (d: AppData) => d.months['2026-12'].car.map((x) => ({ ...x, id: '' }))
    expect(withoutIds(importRefuels(empty, text).data)).toEqual(withoutIds(legacy.data()))
    expect(importRefuels(empty, text).data.imported).toEqual(legacy.data().imported)
  })
})
