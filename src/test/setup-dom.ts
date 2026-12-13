/** Preparação dos testes de tela: o jsdom não implementa estas funções. */
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { fresh } from '@/domain/migrate'
import { appStore } from '@/store'

window.matchMedia = vi.fn().mockReturnValue({
  matches: false,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
})
window.scrollTo = () => {}

beforeEach(() => {
  appStore.setState({
    data: { ...fresh(), onboarded: true },
    notice: null,
    undoSnapshot: null,
  })
})
afterEach(cleanup)
