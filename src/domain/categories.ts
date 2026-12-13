import type { AppData, Bill } from './types'

/** Ícone escolhido pelo nome da conta, quando não há um manual. */
const RULES: [RegExp, string][] = [
  [/spotify|deezer|m[uú]sica/i, 'music'],
  [/apple|icloud|google one|drive/i, 'cloud'],
  [/netflix|prime|disney|\bmax\b|globoplay|stream|\btv\b/i, 'tv'],
  [/totalpass|gympass|wellhub|academia|smart ?fit/i, 'dumbbell'],
  [/ifood|rappi|restaurante|mercado|comida|lanche/i, 'utensils'],
  [/dentista|odonto/i, 'smile'],
  [/m[eé]dic|sa[uú]de|farm[aá]cia|psic/i, 'heart'],
  [/internet|wi-?fi|fibra/i, 'wifi'],
  [/vivo|claro|\btim\b|\boi\b|celular|telefone/i, 'phone'],
  [/moto|bike|bicicleta/i, 'bike'],
  [/gasolina|combust|posto|etanol/i, 'fuel'],
  [/carro|uber|\b99\b|[oô]nibus|transporte/i, 'car'],
  [/chatgpt|\bgpt|openai|\bia\b|cursor/i, 'sparkles'],
  [/aluguel|condom|casa|[aá]gua/i, 'home'],
  [/\bluz\b|energia/i, 'zap'],
  [/faculdade|curso|escola|livro/i, 'book'],
  [/seguro/i, 'shield'],
  [/viagem|f[eé]rias/i, 'plane'],
  [/presente|natal/i, 'gift'],
]

/** Ícones que podem ser escolhidos numa conta. */
export const BILL_ICONS = [
  'receipt',
  'music',
  'cloud',
  'tv',
  'dumbbell',
  'utensils',
  'phone',
  'wifi',
  'smile',
  'heart',
  'bike',
  'fuel',
  'car',
  'sparkles',
  'home',
  'zap',
  'book',
  'bag',
  'ticket',
  'gift',
  'shield',
  'plane',
]

export const GOAL_ICONS = [
  'target',
  'shield',
  'plane',
  'phone',
  'car',
  'home',
  'gift',
  'book',
  'heart',
  'sparkles',
]

/** Categorias de gasto e seus ícones. */
export const CATEGORIES: [string, string][] = [
  ['Alimentação', 'utensils'],
  ['Transporte', 'car'],
  ['Lazer', 'ticket'],
  ['Compras', 'bag'],
  ['Saúde', 'heart'],
  ['Casa', 'home'],
  ['Outros', 'tag'],
]

export function autoIcon(name: string): string {
  return RULES.find(([rule]) => rule.test(name))?.[1] ?? 'receipt'
}

export const billIcon = (bill: Pick<Bill, 'name' | 'icon'>) =>
  bill.icon && (BILL_ICONS.includes(bill.icon) || bill.icon === 'target')
    ? bill.icon
    : autoIcon(bill.name)

export function categoryIcon(data: AppData, cat: string): string {
  if (cat.startsWith('lim:')) {
    const bill = data.fixed.find((f) => `lim:${f.id}` === cat)
    return bill ? billIcon(bill) : 'tag'
  }
  return CATEGORIES.find(([name]) => name === cat)?.[1] ?? 'tag'
}
