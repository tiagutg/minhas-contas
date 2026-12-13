import { Check } from 'lucide-react'
import { useApp } from '@/features/app-context'
import { Avatar, Pill, ProgressBar, Row, SmallButton } from '@/features/common/ui'
import { amt, installmentNumber, status, type MonthTotals } from '@/domain/bills'
import { billIcon } from '@/domain/categories'
import { togglePaid } from '@/domain/edits'
import { brl } from '@/domain/format'
import type { Bill } from '@/domain/types'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'

/** Uma conta do mês. No modo `pay` mostra o botão Pagar; senão, o círculo. */
export function BillRow({ bill, totals, pay }: { bill: Bill; totals: MonthTotals; pay?: boolean }) {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const change = useAppStore((s) => s.change)
  const amount = amt(data, bill, k)
  const state = status(bill, totals.month, k)
  const paid = !!totals.month.paid[bill.id]
  const highlight = state && state.tone !== 'paid' ? state : null

  const details: string[] = []
  if (bill.kind === 'parcela')
    details.push(`Parcela ${installmentNumber(bill, k)} de ${bill.total}`)
  if (bill.due && !highlight) details.push(`Vence dia ${bill.due}`)
  if (bill.kind === 'anual') details.unshift('Anual')
  if (bill.vari && totals.month.vals?.[bill.id] == null) details.push('valor estimado')

  const toggle = () => {
    // Conta variável pede o valor real antes de ser marcada como paga.
    if (!paid && bill.vari) return openSheet({ type: 'payVariable', id: bill.id })
    const result = togglePaid(data, k, bill.id)
    if ('apply' in result) change(result.message, result.apply)
  }

  return (
    <Row
      icon={billIcon(bill)}
      title={bill.name}
      done={!pay && paid}
      onClick={() => openSheet({ type: 'bill', id: bill.id })}
      value={pay ? undefined : brl(amount)}
      subtitle={
        <>
          {highlight && <Pill tone={highlight.tone}>{highlight.text}</Pill>}
          {pay && <b className="font-semibold text-foreground">{brl(amount)}</b>}
          {pay && details.length > 0 && ' · '}
          {details.join(' · ')}
        </>
      }
      trailing={
        pay ? (
          <SmallButton variant="ghost" className="bg-ok/15 font-semibold text-ok" onClick={toggle}>
            Pagar
          </SmallButton>
        ) : (
          <button
            type="button"
            role="checkbox"
            aria-checked={paid}
            aria-label={`Marcar ${bill.name} como paga`}
            onClick={toggle}
            className={cn(
              'grid size-[30px] shrink-0 place-items-center rounded-full border-2 bg-card',
              paid && 'border-ok bg-ok text-white',
            )}
          >
            <Check className={cn('size-4', !paid && 'opacity-0')} strokeWidth={3} />
          </button>
        )
      }
    />
  )
}

/** Um limite de gasto e quanto já foi usado dele. */
export function LimitRow({
  bill,
  totals,
  editable,
}: {
  bill: Bill
  totals: MonthTotals
  editable?: boolean
}) {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const amount = amt(data, bill, k)
  const spent = totals.spent[bill.id] || 0
  const over = spent > amount

  const content = (
    <>
      <div className="flex items-center justify-between gap-2.5 text-[15px]">
        <Avatar name={billIcon(bill)} />
        <b className="flex-1 text-left font-medium">{bill.name}</b>
        <span className="text-[13px] text-muted-foreground">
          {brl(spent)} de {brl(amount)}
        </span>
      </div>
      <ProgressBar value={amount ? Math.min(spent / amount, 1) : 1} over={over} className="mb-1" />
      <div
        className={cn('text-left text-[13px]', over ? 'text-destructive' : 'text-muted-foreground')}
      >
        {over ? `Passou ${brl(spent - amount)}` : `Restam ${brl(amount - spent)}`}
      </div>
    </>
  )
  const className = 'block w-full border-b py-2.5 last:border-b-0'

  return editable ? (
    <button
      type="button"
      className={className}
      onClick={() => openSheet({ type: 'bill', id: bill.id })}
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  )
}
