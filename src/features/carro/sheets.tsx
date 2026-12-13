import {
  CarSettingsForm,
  MaintenanceForm,
  PasteForm,
  RefuelForm,
  TodoForm,
  UberForm,
} from '@/features/carro/car-forms'
import type { SheetRegistry } from '@/features/sheet-types'

export const carroSheets: SheetRegistry = {
  refuel: {
    title: (spec) => (spec.id ? 'Editar abastecimento' : 'Abastecimento'),
    render: (p) => <RefuelForm {...p} />,
  },
  maintenance: {
    title: (spec) => (spec.id ? 'Editar gasto do carro' : 'Manutenção e outros'),
    render: (p) => <MaintenanceForm {...p} />,
  },
  uber: {
    title: (spec) => (spec.id ? 'Editar ganho Uber' : 'Ganho Uber'),
    render: (p) => <UberForm {...p} />,
  },
  todo: {
    title: (spec) => (spec.id ? 'Manutenção pendente' : 'Nova manutenção pendente'),
    render: (p) => <TodoForm {...p} />,
  },
  carSettings: {
    title: (_, data) => (data.car ? 'Dados do carro' : 'Configurar carro'),
    render: (p) => <CarSettingsForm {...p} />,
  },
  paste: { title: () => 'Colar mensagem', render: (p) => <PasteForm {...p} /> },
}
