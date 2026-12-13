// @vitest-environment jsdom
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import './test/setup-dom'
import { capitalize, monthLong, monthOf } from './domain/months'
import { appStore } from './store'

describe('esqueleto da interface', () => {
  it('troca de aba', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('tab', { name: 'Carro' }))
    expect(screen.getByRole('tab', { name: 'Carro' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Configure seu carro')).toBeTruthy()
  })

  it('muda de mês e volta para o atual', async () => {
    const user = userEvent.setup()
    render(<App />)
    const name = `${capitalize(monthLong(monthOf(new Date())))} de`
    await user.click(screen.getByRole('button', { name: 'Próximo mês' }))
    expect(screen.queryByText(name, { exact: false, selector: 'b' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Voltar para o mês atual' }))
    expect(screen.getByText(name, { exact: false, selector: 'b' })).toBeTruthy()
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
    act(() => appStore.getState().change('Conta adicionada', (d) => void (d.since = 1)))
    await screen.findByText('Conta adicionada')
    await user.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(appStore.getState().data.since).not.toBe(1)
  })

  it('mostra as boas-vindas na primeira abertura e cadastra as contas', async () => {
    const user = userEvent.setup()
    appStore.setState((s) => ({ data: { ...s.data, onboarded: false } }))
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Começar' }))
    await user.type(screen.getByRole('textbox', { name: 'Salário' }), '1500')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: '+ Gasolina' }))
    await user.type(screen.getAllByRole('textbox', { name: 'Valor' })[0], '200')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Ir para o app' }))

    const { data } = appStore.getState()
    expect(data.onboarded).toBe(true)
    expect(data.salHist).toEqual([{ from: '0000-00', amount: 1500 }])
    expect(data.fixed).toMatchObject([{ name: 'Gasolina', kind: 'limite' }])
    expect(screen.getByTestId('sobra').textContent).toContain('1.300,00')
  })

  it('abre o formulário de abastecimento pelo link #abastecer', async () => {
    const user = userEvent.setup()
    location.hash = '#abastecer'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Abastecimento do carro' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Copiar mensagem' }))
    expect(screen.getByRole('alert').textContent).toBe('Digite o valor.')

    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '50')
    await user.click(screen.getByRole('button', { name: 'Copiar mensagem' }))
    expect(await navigator.clipboard.readText()).toMatch(/MC1\.[A-Za-z0-9_-]+$/)
    location.hash = ''
  })
})
