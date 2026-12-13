import { useApp } from '@/features/app-context'
import { BillRow, LimitRow } from '@/features/bills/bill-rows'
import {
  Card,
  CardHeader,
  EmptyState,
  GroupLabel,
  ProgressBar,
  SmallButton,
} from '@/features/common/ui'
import { byDue, calc, unpaidBills } from '@/domain/bills'
import { brl } from '@/domain/format'
import { useAppStore } from '@/store'

export function ContasScreen() {
  const { month: k, openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  const totals = calc(data, k)
  const bills = totals.items.filter((f) => f.kind !== 'limite')
  const limits = totals.items.filter((f) => f.kind === 'limite')
  const unpaid = unpaidBills(data, k)
  const paid = bills.filter((f) => totals.month.paid[f.id]).sort(byDue)

  return (
    <Card>
      <CardHeader title="Contas do mês">
        <SmallButton onClick={() => openSheet({ type: 'bill' })}>Nova conta</SmallButton>
      </CardHeader>
      {bills.length > 0 && (
        <div className="mb-1 flex items-center gap-2.5 text-sm text-muted-foreground">
          <span>
            {paid.length} de {bills.length} pagas
          </span>
          <ProgressBar
            value={paid.length / bills.length}
            color="var(--ok)"
            className="my-0 flex-1"
          />
          <span>{brl(totals.paidTotal)}</span>
        </div>
      )}
      <p className="mb-1.5 rounded-[10px] bg-muted px-3 py-2 text-[13px] text-muted-foreground">
        Toque no círculo quando pagar. Toque na conta para editar.
      </p>

      {unpaid.length > 0 && (
        <>
          <GroupLabel label="A pagar" value={brl(totals.fixedTotal - totals.paidTotal)} />
          {unpaid.map((f) => (
            <BillRow key={f.id} bill={f} totals={totals} />
          ))}
        </>
      )}
      {limits.length > 0 && (
        <>
          <GroupLabel label="Limites" />
          {limits.map((f) => (
            <LimitRow key={f.id} bill={f} totals={totals} editable />
          ))}
        </>
      )}
      {paid.length > 0 && (
        <>
          <GroupLabel label="Pagas" value={brl(totals.paidTotal)} />
          {paid.map((f) => (
            <BillRow key={f.id} bill={f} totals={totals} />
          ))}
        </>
      )}
      {!totals.items.length && (
        <EmptyState
          icon="cal"
          title="Nenhuma conta neste mês"
          action={{ label: 'Adicionar conta', onClick: () => openSheet({ type: 'bill' }) }}
        >
          Contas fixas, parceladas e limites de gasto aparecem aqui.
        </EmptyState>
      )}
    </Card>
  )
}
