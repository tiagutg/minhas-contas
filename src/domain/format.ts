export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** Lê um valor digitado, como `R$ 1.234,56`. Devolve `NaN` se não for um número. */
export function parseAmount(value: string | number): number {
  let v = String(value)
    .trim()
    .replace(/[R$\s]/g, '')
  if (!v) return NaN
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.')
  const n = parseFloat(v)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN
}

export function parseInteger(value: string | number): number {
  const n = Number(String(value).trim())
  return Number.isInteger(n) ? n : NaN
}

/** Lê o km do painel, ignorando tudo que não for dígito. */
export function parseKm(value: string | number): number {
  const v = String(value).replace(/\D/g, '')
  return v ? parseInteger(v) : 0
}

/** Valor no formato dos campos de digitação: `1234,50`. */
export const toInput = (n: number) => n.toFixed(2).replace('.', ',')

export const sum = (items: { amount: number }[]) => items.reduce((s, x) => s + x.amount, 0)
