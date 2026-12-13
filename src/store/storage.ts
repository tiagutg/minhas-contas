/** Leitura e gravação no localStorage, no mesmo formato do app antigo. */
import { fresh, migrate } from '@/domain/migrate'
import type { AppData } from '@/domain/types'

export const DATA_KEY = 'minhas-contas-v1'
export const THEME_KEY = 'minhas-contas-tema'
/** Cópia do que estava salvo e não pôde ser lido. */
export const CORRUPT_KEY = `${DATA_KEY}-corrompido`

export type Theme = 'auto' | 'light' | 'dark'

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export function loadData(storage: KeyValueStorage, now = new Date()): AppData {
  let raw: string | null = null
  try {
    raw = storage.getItem(DATA_KEY)
    const data = raw === null ? null : migrate(JSON.parse(raw), now)
    if (data) return data
  } catch {
    // JSON quebrado ou armazenamento bloqueado.
  }
  if (raw !== null) {
    // Guarda o original antes que um estado novo seja gravado por cima.
    try {
      storage.setItem(CORRUPT_KEY, raw)
    } catch {
      // Sem espaço: não há onde guardar a cópia.
    }
  }
  return fresh(now)
}

/** Grava o JSON puro. Devolve `false` se o navegador não deixar salvar. */
export function saveData(storage: KeyValueStorage, data: AppData): boolean {
  try {
    storage.setItem(DATA_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function loadTheme(storage: KeyValueStorage): Theme {
  try {
    const theme = storage.getItem(THEME_KEY)
    return theme === 'light' || theme === 'dark' ? theme : 'auto'
  } catch {
    return 'auto'
  }
}

export function saveTheme(storage: KeyValueStorage, theme: Theme) {
  try {
    storage.setItem(THEME_KEY, theme)
  } catch {
    // O tema vale só até fechar o app.
  }
}

/** Pede ao navegador para não apagar os dados quando faltar espaço. */
export function requestPersistence() {
  try {
    navigator.storage?.persist?.().catch(() => {})
  } catch {
    // Navegador sem suporte.
  }
}
