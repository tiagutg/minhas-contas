import { emptyMonth } from './bills'
import { brl, toInput } from './format'
import { isIsoDate } from './months'
import type { AppData, FuelUse, IsoDate } from './types'

/** Conteúdo do código MC1: abastecimento enviado pelo formulário. */
export interface SharedRefuel {
  /** Identificador do formulário, para não importar duas vezes. */
  i: string
  a: number
  u: FuelUse
  l: number
  k: number
  d: IsoDate
}

export const USE_LABEL: Record<FuelUse, string> = {
  trabalho: 'Trabalho',
  lazer: 'Lazer',
  uber: 'Uber',
}

export const newId = () => Math.random().toString(36).slice(2, 10)

export function encodeRefuel(refuel: SharedRefuel): string {
  const bytes = new TextEncoder().encode(JSON.stringify(refuel))
  const base64 = btoa(String.fromCharCode(...bytes))
  return `MC1.${base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`
}

/** Lê a parte depois de `MC1.`. Lança erro se o código estiver corrompido. */
export function decodeRefuel(code: string): SharedRefuel {
  let base64 = code.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4) base64 += '='
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}

/** Mensagem que o formulário manda pelo WhatsApp. */
export function refuelMessage(r: SharedRefuel): string {
  const liters = r.l ? `\nLitros: ${toInput(r.l)}` : ''
  const km = r.k ? `\nKm: ${r.k.toLocaleString('pt-BR')}` : ''
  const date = r.d.split('-').reverse().join('/')
  return `Abastecimento do carro\nValor: ${brl(r.a)}\nPara: ${USE_LABEL[r.u]}${liters}${km}\nData: ${date}\n\nCódigo para o app: ${encodeRefuel(r)}`
}

/**
 * Lança todos os códigos MC1 encontrados no texto, ignorando os repetidos.
 * Devolve uma cópia dos dados; o original não muda.
 */
export function importRefuels(data: AppData, text: string, makeId = newId) {
  const next: AppData = JSON.parse(JSON.stringify(data))
  let added = 0
  let duplicates = 0

  for (const [, code] of text.matchAll(/MC1\.([A-Za-z0-9_-]+)/g)) {
    let r: SharedRefuel
    try {
      r = decodeRefuel(code)
    } catch {
      continue
    }
    const key = `${r.i}:${r.a}`
    if (!(+r.a > 0) || !isIsoDate(r.d)) continue
    if (next.imported.includes(key)) {
      duplicates++
      continue
    }
    const month = (next.months[r.d.slice(0, 7)] ??= emptyMonth())
    month.car.push({
      id: makeId(),
      type: 'gas',
      amount: +r.a,
      who: 'ela',
      use: USE_LABEL[r.u] ? r.u : 'trabalho',
      liters: +r.l || 0,
      km: +r.k || 0,
      date: r.d,
    })
    next.imported.push(key)
    added++
  }
  next.imported = next.imported.slice(-300)
  return { data: next, added, duplicates }
}
