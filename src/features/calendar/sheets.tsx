import { CalendarForm } from '@/features/calendar/calendar-form'
import type { SheetRegistry } from '@/features/sheet-types'

export const calendarSheets: SheetRegistry = {
  calendar: { title: () => 'Avisos no Calendário', render: () => <CalendarForm /> },
}
