import { ACTIONS } from '@/components/layout/actions'
import { BottomSheet } from '@/components/layout/bottom-sheet'
import { QuickAdd } from '@/components/layout/quick-add'
import { useApp } from '@/features/app-context'
import { SHEETS } from '@/features/registry'
import { actionSheet, type SheetDef, type SheetSpec, type SheetType } from '@/features/sheet-types'
import { useAppStore } from '@/store'

/** A folha que está aberta (ou fechando). */
export interface SheetState {
  spec: SheetSpec
  open: boolean
  /** Muda a cada abertura, para o formulário começar limpo. */
  key: number
}

export function SheetHost({ sheet, close }: { sheet: SheetState | null; close: () => void }) {
  const { openSheet } = useApp()
  const data = useAppStore((s) => s.data)
  if (!sheet) return null

  const { spec } = sheet
  const def = SHEETS[spec.type] as SheetDef<SheetType> | undefined
  const title =
    spec.type === 'quick'
      ? 'O que você quer adicionar?'
      : spec.type === 'pending'
        ? ACTIONS[spec.action].label
        : (def?.title(spec, data) ?? '')

  return (
    <BottomSheet open={sheet.open} title={title} onClose={close}>
      <div key={sheet.key}>
        {spec.type === 'quick' ? (
          <QuickAdd onAction={(action) => openSheet(actionSheet(action))} />
        ) : def ? (
          def.render({ spec, close })
        ) : (
          <p className="text-sm text-muted-foreground">Esta parte ainda está em construção.</p>
        )}
      </div>
    </BottomSheet>
  )
}
