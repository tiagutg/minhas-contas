import { BillForm, PayVariableForm } from '@/features/contas/bill-form'
import type { SheetRegistry } from '@/features/sheet-types'

export const contasSheets: SheetRegistry = {
  bill: {
    title: (spec) => (spec.id ? 'Editar conta' : 'Nova conta'),
    render: (p) => <BillForm {...p} />,
  },
  payVariable: {
    title: (spec, data) => `Quanto veio ${data.fixed.find((f) => f.id === spec.id)?.name ?? ''}?`,
    render: (p) => <PayVariableForm {...p} />,
  },
}
