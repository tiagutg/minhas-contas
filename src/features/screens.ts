import type { ComponentType } from 'react'
import type { TabId } from '@/components/layout/tabs'
import { ResumoScreen } from '@/features/resumo/resumo-screen'
import { ContasScreen } from '@/features/contas/contas-screen'
import { GastosScreen } from '@/features/gastos/gastos-screen'
import { CarroScreen } from '@/features/carro/carro-screen'
import { MetasScreen } from '@/features/metas/metas-screen'

export const SCREENS: Partial<Record<TabId, ComponentType>> = {
  resumo: ResumoScreen,
  contas: ContasScreen,
  gastos: GastosScreen,
  carro: CarroScreen,
  metas: MetasScreen,
}
