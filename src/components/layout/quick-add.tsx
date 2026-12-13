import { IconBadge } from '@/components/icon-badge'
import { useAppStore } from '@/store'
import { ACTIONS, type ActionId } from './actions'

const OPTIONS: { id: ActionId; title: string; hint: string }[] = [
  { id: 'addVar', title: 'Gasto', hint: 'Algo que você comprou ou pagou' },
  { id: 'addGas', title: 'Abastecer', hint: 'Gasolina do carro' },
  { id: 'addUber', title: 'Ganho Uber', hint: 'Quanto você fez rodando' },
  { id: 'addFixed', title: 'Conta', hint: 'Algo que se repete todo mês' },
  { id: 'addExtra', title: 'Renda extra', hint: 'Dinheiro além do salário' },
  { id: 'addGoal', title: 'Meta', hint: 'Juntar para um objetivo' },
]

/** Opções do botão + do cabeçalho. */
export function QuickAdd({ onAction }: { onAction: (action: ActionId) => void }) {
  const hasGoals = useAppStore((s) => s.data.goals.length > 0)
  // Com metas criadas, a última opção vira "Guardar".
  const options = hasGoals
    ? [
        ...OPTIONS.slice(0, -1),
        { id: 'dep' as const, title: 'Guardar', hint: 'Colocar dinheiro em uma meta' },
      ]
    : OPTIONS

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map(({ id, title, hint }) => (
        <button
          key={id}
          type="button"
          onClick={() => onAction(id)}
          className="flex flex-col items-start gap-2.5 rounded-2xl border bg-card p-4 text-left"
        >
          <IconBadge icon={ACTIONS[id].icon} color={ACTIONS[id].color} />
          <span>
            <b className="block text-[15px] font-semibold">{title}</b>
            <small className="text-[13px] leading-tight text-muted-foreground">{hint}</small>
          </span>
        </button>
      ))}
    </div>
  )
}
