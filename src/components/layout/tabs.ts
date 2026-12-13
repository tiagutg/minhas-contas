import { CalendarDays, Car, ChartPie, ShoppingCart, Target } from 'lucide-react'

export const TABS = [
  { id: 'resumo', label: 'Resumo', icon: ChartPie },
  { id: 'contas', label: 'Contas', icon: CalendarDays },
  { id: 'gastos', label: 'Gastos', icon: ShoppingCart },
  { id: 'carro', label: 'Carro', icon: Car },
  { id: 'metas', label: 'Metas', icon: Target },
] as const

export type TabId = (typeof TABS)[number]['id']
