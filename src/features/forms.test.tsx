// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import '@/test/setup-dom'
import { encodeRefuel } from '@/domain/share'
import { monthOf, ymd } from '@/domain/months'
import type { AppData } from '@/domain/types'
import { AppContext, type AppUi } from '@/features/app-context'
import { BackupForm } from '@/features/backup/backup-form'
import {
  CarSettingsForm,
  MaintenanceForm,
  PasteForm,
  RefuelForm,
  TodoForm,
  UberForm,
} from '@/features/carro/car-forms'
import { BillForm, PayVariableForm } from '@/features/contas/bill-form'
import { ExpenseForm } from '@/features/gastos/expense-form'
import { DepositForm, GoalForm } from '@/features/metas/goal-forms'
import { ExtraForm, SalaryForm } from '@/features/resumo/income-forms'
import { appStore } from '@/store'

const k = monthOf(new Date())
const data = () => appStore.getState().data
const monthData = () => data().months[k]
const seed = (patch: Partial<AppData>) =>
  appStore.setState((s) => ({ data: { ...s.data, ...patch } }))

function open(form: (close: () => void) => ReactNode) {
  const close = vi.fn()
  const app: AppUi = {
    month: k,
    setMonth: () => {},
    openSheet: vi.fn(),
    goTab: () => {},
    query: '',
    setQuery: () => {},
    touring: false,
    setTouring: () => {},
  }
  render(<AppContext value={app}>{form(close)}</AppContext>)
  const user = userEvent.setup()
  const type = async (name: string, value: string) => {
    const field = screen.getByRole('textbox', { name })
    await user.clear(field)
    await user.type(field, value)
  }
  const click = (name: string | RegExp) => user.click(screen.getByRole('button', { name }))
  return { user, type, click, close, app }
}

const bill = {
  id: 'luz',
  name: 'Luz',
  kind: 'fixa' as const,
  due: '10',
  vari: true,
  from: '2020-01',
  hist: [{ from: '0000-00', amount: 120 }],
}

describe('conta', () => {
  it('cria uma conta parcelada com o mês da primeira parcela', async () => {
    const f = open((close) => <BillForm spec={{ type: 'bill' }} close={close} />)
    await f.type('Nome', 'Moto')
    await f.click(/Parcelada/)
    await f.type('Valor da parcela (R$)', '740')
    await f.type('Total de parcelas', '12')
    await f.click('Salvar')

    expect(data().fixed).toMatchObject([
      { name: 'Moto', kind: 'parcela', total: 12, hist: [{ amount: 740 }] },
    ])
    expect(data().fixed[0].start! > k).toBe(true)
    expect(f.close).toHaveBeenCalled()
  })

  it('cria conta anual e limite', async () => {
    const annual = open((close) => <BillForm spec={{ type: 'bill' }} close={close} />)
    await annual.type('Nome', 'IPVA')
    await annual.click(/^Anual/)
    await annual.type('Valor (R$)', '900')
    await annual.user.selectOptions(screen.getByRole('combobox', { name: 'Mês do pagamento' }), '1')
    await annual.click('Salvar')
    expect(data().fixed[0]).toMatchObject({ kind: 'anual', month: 1 })
  })

  it('mostra o erro e não salva', async () => {
    const f = open((close) => <BillForm spec={{ type: 'bill' }} close={close} />)
    await f.click('Salvar')
    expect(screen.getByRole('alert').textContent).toBe('Digite o nome da conta.')
    await f.type('Nome', 'X')
    await f.type('Valor mensal (R$)', '10')
    await f.type('Dia do vencimento (opcional)', '40')
    await f.click('Salvar')
    expect(screen.getByRole('alert').textContent).toBe('O dia deve ser de 1 a 31.')
    expect(data().fixed).toEqual([])
  })

  it('muda o valor a partir do mês e exclui com dois toques', async () => {
    seed({ fixed: [bill] })
    const f = open((close) => <BillForm spec={{ type: 'bill', id: 'luz' }} close={close} />)
    await f.type('Valor mensal (R$)', '150')
    await f.click('Salvar')
    expect(data().fixed[0].hist).toEqual([
      { from: '0000-00', amount: 120 },
      { from: k, amount: 150 },
    ])

    await f.click('Excluir')
    await f.click('Toque de novo para confirmar')
    expect(data().fixed[0].until).toBe(k)
  })

  it('paga conta variável com o valor do mês', async () => {
    seed({ fixed: [bill] })
    const f = open((close) => (
      <PayVariableForm spec={{ type: 'payVariable', id: 'luz' }} close={close} />
    ))
    await f.type('Valor', '137,40')
    await f.click('Marcar como paga')
    expect(monthData()).toMatchObject({ vals: { luz: 137.4 }, paid: { luz: true } })
  })
})

describe('gastos e renda', () => {
  it('lança um gasto com a categoria como descrição', async () => {
    const f = open((close) => <ExpenseForm spec={{ type: 'expense' }} close={close} />)
    await f.type('Valor', '25,50')
    await f.click('Lazer')
    await f.click('Salvar gasto')
    expect(monthData().vars).toMatchObject([
      { amount: 25.5, cat: 'Lazer', desc: 'Lazer', date: ymd(new Date()) },
    ])
    expect(appStore.getState().notice?.message).toContain('lançado')
  })

  it('adiciona renda extra', async () => {
    const f = open((close) => <ExtraForm spec={{ type: 'extra' }} close={close} />)
    await f.type('Valor', '80')
    await f.click('Salvar')
    expect(monthData().extras).toMatchObject([{ amount: 80, desc: 'Renda extra' }])
  })

  it('muda o salário só do mês ou daqui em diante', async () => {
    const f = open((close) => <SalaryForm close={close} />)
    await f.type('Salário', '2000')
    await f.click('Só este mês')
    await f.click('Salvar')
    expect(monthData().salOv).toBe(2000)

    await f.click(/A partir de/)
    await f.click('Salvar')
    expect(monthData().salOv).toBeUndefined()
    expect(data().salHist.at(-1)).toEqual({ from: k, amount: 2000 })
  })
})

describe('metas', () => {
  it('cria a meta, guarda e não deixa retirar demais', async () => {
    const goal = open((close) => <GoalForm spec={{ type: 'goal' }} close={close} />)
    await goal.type('Nome da meta', 'Viagem')
    await goal.type('Quanto você quer juntar (R$)', '500')
    await goal.click('Salvar')
    const id = data().goals[0].id

    const save = open((close) => <DepositForm spec={{ type: 'deposit', id }} close={close} />)
    await save.type('Valor', '100')
    await save.click('Guardar')
    expect(data().goals[0].deps).toMatchObject([{ amount: 100 }])
  })

  it('recusa retirada maior que o guardado', async () => {
    seed({
      goals: [
        { id: 'm', name: 'Viagem', target: 500, deps: [{ id: 'd', amount: 50, date: `${k}-01` }] },
      ],
    })
    const f = open((close) => (
      <DepositForm spec={{ type: 'deposit', id: 'm', withdraw: true }} close={close} />
    ))
    await f.type('Valor', '60')
    await f.click('Retirar')
    expect(screen.getByRole('alert').textContent).toContain('A meta tem só')
  })
})

describe('carro', () => {
  it('quando ela paga, sugere o trabalho dela', async () => {
    const f = open((close) => <RefuelForm spec={{ type: 'refuel' }} close={close} />)
    await f.type('Valor', '100')
    await f.click('Namorada')
    await f.type('Litros (opcional)', '16')
    await f.type('Km no painel (opcional)', '72.500')
    await f.click('Salvar')
    expect(monthData().car).toMatchObject([
      { type: 'gas', who: 'ela', use: 'trabalho', liters: 16, km: 72500 },
    ])
  })

  it('lança ganho Uber', async () => {
    const f = open((close) => <UberForm spec={{ type: 'uber' }} close={close} />)
    await f.type('Valor', '300')
    await f.click('Salvar')
    expect(monthData().uber).toMatchObject([{ amount: 300 }])
  })

  it('transforma a pendência em gasto', async () => {
    seed({ carTodo: [{ id: 't', name: 'Pneus', est: 800 }] })
    const f = open((close) => (
      <MaintenanceForm spec={{ type: 'maintenance', todo: 't' }} close={close} />
    ))
    await f.click('Salvar')
    expect(monthData().car).toMatchObject([{ type: 'manut', desc: 'Pneus', amount: 800 }])
    expect(data().carTodo).toEqual([])
  })

  it('anota uma pendência', async () => {
    const f = open((close) => <TodoForm spec={{ type: 'todo' }} close={close} />)
    await f.click('Freios')
    await f.click('Salvar')
    expect(data().carTodo).toMatchObject([{ name: 'Freios', est: 0 }])
  })

  it('configura o carro com parcela e seguro', async () => {
    const f = open((close) => <CarSettingsForm close={close} />)
    await f.type('Carro', 'Onix')
    await f.type('Valor da parcela', '700')
    await f.type('Total de parcelas', '48')
    await f.type('Valor por mês', '180')
    await f.click('Salvar')
    expect(data().car).toEqual({ name: 'Onix', partner: 'Namorada' })
    expect(data().fixed.map((b) => [b.name, b.kind, b.car])).toEqual([
      ['Parcela do carro', 'parcela', true],
      ['Seguro do carro', 'fixa', true],
    ])
  })

  it('importa a mensagem colada uma vez só', async () => {
    const code = encodeRefuel({ i: 'a', a: 50, u: 'uber', l: 0, k: 0, d: `${k}-01` })
    const f = open((close) => <PasteForm close={close} />)
    await f.type('Mensagem', code)
    await f.click('Lançar')
    await f.click('Lançar')
    expect(monthData().car).toHaveLength(1)
    expect(screen.getByRole('alert').textContent).toBe('Esse abastecimento já foi lançado.')
  })
})

describe('backup', () => {
  it('restaura um backup antigo e recusa texto inválido', async () => {
    const f = open((close) => <BackupForm close={close} />)
    await f.type('Ou cole o texto do backup', 'nada')
    await f.click('Restaurar')
    const form = screen.getByRole('button', { name: 'Restaurar' }).closest('form')!
    expect(within(form).getByRole('alert').textContent).toBe('Esse backup não é válido.')

    const field = screen.getByRole('textbox', { name: 'Ou cole o texto do backup' })
    await f.user.clear(field)
    await f.user.click(field)
    await f.user.paste(JSON.stringify({ salary: 900, fixed: [], months: {} }))
    await f.click('Restaurar')
    expect(data().salHist).toEqual([{ from: '0000-00', amount: 900 }])
    expect(data().onboarded).toBe(true)
  })
})
