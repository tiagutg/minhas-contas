import { createContext, useContext } from 'react'
import type { TabId } from '@/components/layout/tabs'
import type { MonthKey } from '@/domain/types'
import type { SheetSpec } from './sheet-types'

export interface AppUi {
  /** Mês que está sendo visto. */
  month: MonthKey
  setMonth: (month: MonthKey) => void
  openSheet: (spec: SheetSpec) => void
  goTab: (tab: TabId) => void
  /** Busca da aba Gastos. */
  query: string
  setQuery: (query: string) => void
  /** Boas-vindas abertas de novo pela ajuda. */
  touring: boolean
  setTouring: (touring: boolean) => void
}

export const AppContext = createContext<AppUi | null>(null)

export function useApp(): AppUi {
  const app = useContext(AppContext)
  if (!app) throw new Error('AppContext ausente')
  return app
}
