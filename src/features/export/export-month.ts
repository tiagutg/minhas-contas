import { toast } from 'sonner'
import { buildCSV } from '@/domain/csv'
import { monthLong } from '@/domain/months'
import type { AppData, MonthKey } from '@/domain/types'
import { download } from '@/lib/download'

export function exportMonth(data: AppData, k: MonthKey) {
  download(`minhas-contas-${k}.csv`, buildCSV(data, k), 'text/csv;charset=utf-8')
  toast(`Planilha de ${monthLong(k)} gerada`)
}
