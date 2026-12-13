import { ExtraForm, SalaryForm } from '@/features/resumo/income-forms'
import type { SheetRegistry } from '@/features/sheet-types'

export const resumoSheets: SheetRegistry = {
  salary: { title: () => 'Salário', render: (p) => <SalaryForm {...p} /> },
  extra: {
    title: (spec) => (spec.id ? 'Editar renda extra' : 'Nova renda extra'),
    render: (p) => <ExtraForm {...p} />,
  },
}
