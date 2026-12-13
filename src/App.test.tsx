// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import App from './App'
import { capitalize, monthLong, monthOf } from './domain/months'
import { appStore } from './store'

beforeAll(() => {
  // O jsdom não implementa estas funções do navegador.
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })
  window.scrollTo = () => {}
})
afterEach(cleanup)

describe('esqueleto da interface', () => {
  it('troca de aba', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('tab', { name: 'Carro' }))
    expect(screen.getByRole('tab', { name: 'Carro' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Carro')
  })

  it('muda de mês e volta para o atual', async () => {
    const user = userEvent.setup()
    render(<App />)
    const name = `${capitalize(monthLong(monthOf(new Date())))} de`
    await user.click(screen.getByRole('button', { name: 'Próximo mês' }))
    expect(screen.queryByText(name, { exact: false })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Voltar para o mês atual' }))
    expect(screen.getByText(name, { exact: false })).toBeTruthy()
  })

  it('abre o menu, muda o tema e fecha', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    await user.click(screen.getByRole('button', { name: 'Escuro' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('minhas-contas-tema')).toBe('dark')
    await user.click(screen.getByRole('button', { name: 'Fechar menu' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('mostra o aviso e desfaz a mudança', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => appStore.getState().change('Conta adicionada', (d) => void (d.onboarded = true)))
    await screen.findByText('Conta adicionada')
    await user.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(appStore.getState().data.onboarded).toBe(false)
  })
})
