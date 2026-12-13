import { DepositForm, GoalForm } from '@/features/metas/goal-forms'
import type { SheetRegistry } from '@/features/sheet-types'

export const metasSheets: SheetRegistry = {
  goal: {
    title: (spec) => (spec.id ? 'Editar meta' : 'Nova meta'),
    render: (p) => <GoalForm {...p} />,
  },
  deposit: {
    title: (spec) => (spec.withdraw ? 'Retirar da meta' : 'Guardar na meta'),
    render: (p) => <DepositForm {...p} />,
  },
}
