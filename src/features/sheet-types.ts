import type { ReactNode } from 'react'
import type { ActionId } from '@/components/layout/actions'
import type { AppData, MonthKey } from '@/domain/types'

/** Qual folha abrir, e com quais dados. */
export type SheetSpec =
  | { type: 'quick' }
  | { type: 'expense'; id?: string; month?: MonthKey }
  | { type: 'bill'; id?: string; car?: boolean }
  | { type: 'payVariable'; id: string }
  | { type: 'extra'; id?: string }
  | { type: 'salary' }
  | { type: 'goal'; id?: string }
  | { type: 'deposit'; id?: string; withdraw?: boolean }
  | { type: 'refuel'; id?: string; month?: MonthKey }
  | { type: 'maintenance'; id?: string; month?: MonthKey; todo?: string }
  | { type: 'uber'; id?: string; month?: MonthKey }
  | { type: 'todo'; id?: string }
  | { type: 'carSettings' }
  | { type: 'paste' }
  | { type: 'backup' }
  | { type: 'help' }
  | { type: 'calendar' }

export type SheetType = SheetSpec['type']

export interface SheetProps<T extends SheetType> {
  spec: Extract<SheetSpec, { type: T }>
  close: () => void
}

export interface SheetDef<T extends SheetType> {
  title: (spec: Extract<SheetSpec, { type: T }>, data: AppData) => string
  render: (props: SheetProps<T>) => ReactNode
}

export type SheetRegistry = { [T in SheetType]?: SheetDef<T> }

/** A folha de uma ação do menu; `null` para as que acontecem direto, sem folha. */
export function actionSheet(action: ActionId): SheetSpec | null {
  switch (action) {
    case 'addVar':
      return { type: 'expense' }
    case 'addGas':
      return { type: 'refuel' }
    case 'addUber':
      return { type: 'uber' }
    case 'addFixed':
      return { type: 'bill' }
    case 'addExtra':
      return { type: 'extra' }
    case 'addGoal':
      return { type: 'goal' }
    case 'dep':
      return { type: 'deposit' }
    case 'salary':
      return { type: 'salary' }
    case 'carCfg':
      return { type: 'carSettings' }
    case 'backup':
      return { type: 'backup' }
    case 'help':
      return { type: 'help' }
    case 'icsDlg':
      return { type: 'calendar' }
    case 'export':
      return null
  }
}
