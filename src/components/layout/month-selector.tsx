import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { capitalize, idx, keyOf, monthLong } from '@/domain/months'
import type { MonthKey } from '@/domain/types'

export function MonthSelector({
  month,
  currentMonth,
  onChange,
}: {
  month: MonthKey
  currentMonth: MonthKey
  onChange: (month: MonthKey) => void
}) {
  const move = (step: number) => onChange(keyOf(idx(month) + step))

  return (
    <div className="mt-3">
      <div className="flex items-center rounded-xl border bg-card p-[3px]">
        <Button
          variant="ghost"
          className="size-11 text-primary"
          aria-label="Mês anterior"
          onClick={() => move(-1)}
        >
          <ChevronLeft className="size-[22px]" />
        </Button>
        <b className="flex-1 text-center text-[15px] font-semibold" aria-live="polite">
          {capitalize(monthLong(month))} de {month.slice(0, 4)}
        </b>
        <Button
          variant="ghost"
          className="size-11 text-primary"
          aria-label="Próximo mês"
          onClick={() => move(1)}
        >
          <ChevronRight className="size-[22px]" />
        </Button>
      </div>
      {month !== currentMonth && (
        <button
          type="button"
          className="mt-1.5 min-h-7 w-full text-[13px] text-primary"
          onClick={() => onChange(currentMonth)}
        >
          Voltar para o mês atual
        </button>
      )}
    </div>
  )
}
