import { resumoSheets } from '@/features/resumo/sheets'
import { contasSheets } from '@/features/contas/sheets'
import { gastosSheets } from '@/features/gastos/sheets'
import { carroSheets } from '@/features/carro/sheets'
import { metasSheets } from '@/features/metas/sheets'
import { extraSheets } from '@/features/backup/sheets'
import { calendarSheets } from '@/features/calendar/sheets'
import type { SheetRegistry } from '@/features/sheet-types'

export const SHEETS: SheetRegistry = {
  ...resumoSheets,
  ...contasSheets,
  ...gastosSheets,
  ...carroSheets,
  ...metasSheets,
  ...extraSheets,
  ...calendarSheets,
}
