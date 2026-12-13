import type { ComponentType } from 'react'
import type { TabId } from '@/components/layout/tabs'
import { ResumoScreen } from '@/features/resumo/resumo-screen'

export const SCREENS: Partial<Record<TabId, ComponentType>> = {
  resumo: ResumoScreen,
}
