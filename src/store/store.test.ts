import { describe, expect, it } from 'vitest'
import { ensureMonth } from '@/domain/bills'
import { NOW } from '@/domain/testing'
import { createAppStore } from './create-store'
import { CORRUPT_KEY, DATA_KEY, THEME_KEY } from './storage'

function memory(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

const open = (storage: ReturnType<typeof memory>) => createAppStore(storage, () => NOW)

/** Texto como o app antigo grava, com um campo que o domínio não conhece. */
const backup = JSON.stringify({
  v: 3,
  salHist: [{ from: '0000-00', amount: 1500 }],
  fixed: [
    {
      id: 'luz',
      name: 'Luz',
      kind: 'fixa',
      due: '10',
      icon: '',
      car: false,
      vari: true,
      from: '2026-10',
      hist: [{ from: '0000-00', amount: 120 }],
    },
  ],
  months: {
    '2026-12': {
      paid: { luz: true },
      vars: [],
      extras: [],
      car: [],
      uber: [{ id: 'u', amount: 300, km: 0, date: '2026-12-02' }],
      vals: { luz: 137.4 },
    },
  },
  created: '2026-10',
  goals: [],
  onboarded: true,
  imported: [],
  since: 1,
  carTodo: [],
  car: { name: 'Moto', partner: 'Namorada' },
  campoNovo: 'mantido',
})

describe('armazenamento', () => {
  it('lê o backup e grava exatamente o mesmo JSON', () => {
    const storage = memory({ [DATA_KEY]: backup })
    const store = open(storage)
    expect(store.getState().data).toEqual(JSON.parse(backup))
    expect(storage.values.get(DATA_KEY)).toBe(backup)

    store.getState().update(() => {})
    expect(storage.values.get(DATA_KEY)).toBe(backup)
  })

  it('cria o mês atual na primeira abertura', () => {
    const storage = memory()
    open(storage)
    const saved = JSON.parse(storage.values.get(DATA_KEY)!)
    expect(saved).toMatchObject({ v: 3, onboarded: false })
    expect(Object.keys(saved.months)).toEqual(['2026-12'])
  })

  it('converte dados antigos ao ler', () => {
    const v1 = JSON.stringify({ salary: 10, fixed: [], months: {} })
    expect(open(memory({ [DATA_KEY]: v1 })).getState().data.v).toBe(3)
  })

  it('guarda uma cópia do que não conseguiu ler', () => {
    for (const bad of ['{quebrado', '{"outra":"coisa"}']) {
      const storage = memory({ [DATA_KEY]: bad })
      open(storage)
      expect(storage.values.get(CORRUPT_KEY)).toBe(bad)
    }
  })

  it('avisa quando o navegador não deixa salvar', () => {
    const blocked = {
      getItem: () => null,
      setItem: () => {
        throw new Error('cheio')
      },
    }
    expect(createAppStore(blocked, () => NOW).getState().saveFailed).toBe(true)
  })
})

describe('desfazer', () => {
  it('volta ao estado de antes da última mudança', () => {
    const storage = memory({ [DATA_KEY]: backup })
    const store = open(storage)
    const before = store.getState().data

    store.getState().change('Luz voltou para a pagar', (d) => {
      delete ensureMonth(d, '2026-12').paid.luz
    })
    expect(store.getState().data.months['2026-12'].paid).toEqual({})
    expect(store.getState().notice).toEqual({ id: 1, message: 'Luz voltou para a pagar' })
    expect(before.months['2026-12'].paid).toEqual({ luz: true })

    store.getState().undo()
    expect(storage.values.get(DATA_KEY)).toBe(backup)
    expect(store.getState().notice).toBeNull()
  })

  it('desfaz só uma vez', () => {
    const store = open(memory())
    store.getState().change('Um', (d) => void (d.onboarded = true))
    store.getState().undo()
    store.getState().update((d) => void (d.onboarded = true))
    store.getState().undo()
    expect(store.getState().data.onboarded).toBe(true)
  })
})

describe('tema', () => {
  it('lê e grava na mesma chave do app antigo', () => {
    const storage = memory({ [THEME_KEY]: 'dark' })
    const store = open(storage)
    expect(store.getState().theme).toBe('dark')
    store.getState().setTheme('auto')
    expect(storage.values.get(THEME_KEY)).toBe('auto')
  })
})
