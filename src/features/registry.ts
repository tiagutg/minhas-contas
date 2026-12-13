import { resumoSheets } from '@/features/resumo/sheets'
import type { SheetRegistry } from '@/features/sheet-types'

export const SHEETS: SheetRegistry = {
  ...resumoSheets,
}
