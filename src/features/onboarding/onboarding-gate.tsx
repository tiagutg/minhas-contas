import { useApp } from '@/features/app-context'
import { useAppStore } from '@/store'
import { Onboarding } from './onboarding'

/** Mostra as boas-vindas na primeira abertura ou quando pedidas pela ajuda. */
export function OnboardingGate() {
  const { touring } = useApp()
  const onboarded = useAppStore((s) => s.data.onboarded)
  return !onboarded || touring ? <Onboarding /> : null
}
