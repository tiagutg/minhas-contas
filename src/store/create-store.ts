import { createStore } from 'zustand/vanilla'
import { ensureMonth } from '@/domain/bills'
import { migrate } from '@/domain/migrate'
import { monthOf } from '@/domain/months'
import type { AppData } from '@/domain/types'
import {
  loadData,
  loadTheme,
  saveData,
  saveTheme,
  type KeyValueStorage,
  type Theme,
} from './storage'

/** Aviso mostrado depois de uma mudança, com a opção de desfazer. */
export interface Notice {
  /** Muda a cada aviso, mesmo com texto repetido. */
  id: number
  message: string
}

/** Altera uma cópia dos dados. */
export type Recipe = (draft: AppData) => void

export interface AppState {
  data: AppData
  theme: Theme
  /** O navegador recusou a última gravação. */
  saveFailed: boolean
  notice: Notice | null
  /** JSON de antes da última mudança, para desfazer. */
  undoSnapshot: string | null
  /** Muda os dados, grava e permite desfazer. */
  change: (message: string, recipe: Recipe) => void
  /** Muda e grava sem aviso, como ao adiar o lembrete de backup. */
  update: (recipe: Recipe) => void
  undo: () => void
  setTheme: (theme: Theme) => void
}

export function createAppStore(storage: KeyValueStorage, now = () => new Date()) {
  const initial = loadData(storage, now())
  ensureMonth(initial, monthOf(now()))
  const savedOnOpen = saveData(storage, initial)
  let noticeId = 0

  return createStore<AppState>()((set, get) => {
    const commit = (data: AppData, rest: Partial<AppState> = {}) =>
      set({ data, saveFailed: !saveData(storage, data), ...rest })

    const draftWith = (recipe: Recipe) => {
      const draft: AppData = JSON.parse(JSON.stringify(get().data))
      recipe(draft)
      return draft
    }

    return {
      data: initial,
      theme: loadTheme(storage),
      saveFailed: !savedOnOpen,
      notice: null,
      undoSnapshot: null,

      change: (message, recipe) => {
        const undoSnapshot = JSON.stringify(get().data)
        commit(draftWith(recipe), { undoSnapshot, notice: { id: ++noticeId, message } })
      },

      update: (recipe) => commit(draftWith(recipe)),

      undo: () => {
        const { undoSnapshot } = get()
        if (!undoSnapshot) return
        const previous = migrate(JSON.parse(undoSnapshot), now())
        if (previous) commit(previous, { undoSnapshot: null, notice: null })
      },

      setTheme: (theme) => {
        saveTheme(storage, theme)
        set({ theme })
      },
    }
  })
}
