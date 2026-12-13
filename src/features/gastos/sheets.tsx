import { ExpenseForm } from '@/features/gastos/expense-form'
import type { SheetRegistry } from '@/features/sheet-types'

export const gastosSheets: SheetRegistry = {
  expense: {
    title: (spec) => (spec.id ? 'Editar gasto' : 'Novo gasto'),
    render: (p) => <ExpenseForm {...p} />,
  },
}
