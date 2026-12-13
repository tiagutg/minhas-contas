import { useApp } from '@/features/app-context'
import { iconOf } from '@/features/common/icons'
import {
  Avatar,
  Card,
  CardHeader,
  EmptyState,
  Pill,
  ProgressBar,
  SmallButton,
} from '@/features/common/ui'
import { goalSaved } from '@/domain/bills'
import { brl } from '@/domain/format'
import { useAppStore } from '@/store'

export function MetasScreen() {
  const { openSheet } = useApp()
  const goals = useAppStore((s) => s.data.goals)

  return (
    <Card>
      <CardHeader title="Metas">
        <SmallButton onClick={() => openSheet({ type: 'goal' })}>Nova meta</SmallButton>
      </CardHeader>
      {!goals.length && (
        <EmptyState
          icon="target"
          title="Nenhuma meta ainda"
          action={{ label: 'Criar meta', onClick: () => openSheet({ type: 'goal' }) }}
        >
          Separe dinheiro para um objetivo, como uma viagem ou uma reserva. O valor guardado sai da
          sobra do mês.
        </EmptyState>
      )}
      {goals.map((g) => {
        const saved = goalSaved(g)
        const icon = g.icon || 'target'
        const done = saved >= g.target && g.target > 0
        return (
          <div key={g.id} className="border-b py-3.5 last:border-b-0">
            <button
              type="button"
              onClick={() => openSheet({ type: 'goal', id: g.id })}
              className="flex w-full items-center gap-3 text-left"
            >
              <Avatar name={icon} />
              <span className="flex-1">
                <b className="block font-semibold">{g.name}</b>
                <span className="text-[13px] text-muted-foreground">
                  {brl(saved)} de {brl(g.target)}
                </span>
              </span>
              {done ? (
                <Pill tone="paid">Concluída</Pill>
              ) : (
                <span className="text-[13px] text-muted-foreground">
                  {g.target ? Math.floor((saved / g.target) * 100) : 0}%
                </span>
              )}
            </button>
            <ProgressBar
              value={g.target ? Math.min(saved / g.target, 1) : 0}
              color={iconOf(icon).color}
            />
            <div className="text-[13px] text-muted-foreground">
              {done ? 'Meta atingida.' : `Faltam ${brl(Math.max(g.target - saved, 0))}`}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <SmallButton onClick={() => openSheet({ type: 'deposit', id: g.id })}>
                Guardar
              </SmallButton>
              <SmallButton
                variant="outline"
                onClick={() => openSheet({ type: 'deposit', id: g.id, withdraw: true })}
              >
                Retirar
              </SmallButton>
            </div>
          </div>
        )
      })}
    </Card>
  )
}
