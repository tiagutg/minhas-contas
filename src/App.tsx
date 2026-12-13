import { useState } from 'react'
import { ACTIONS, type ActionId } from '@/components/layout/actions'
import { AppHeader } from '@/components/layout/app-header'
import { BottomNav } from '@/components/layout/bottom-nav'
import { BottomSheet } from '@/components/layout/bottom-sheet'
import { MonthSelector } from '@/components/layout/month-selector'
import { QuickAdd } from '@/components/layout/quick-add'
import { SideMenu } from '@/components/layout/side-menu'
import { TABS, type TabId } from '@/components/layout/tabs'
import { Toaster } from '@/components/ui/sonner'
import { monthOf } from '@/domain/months'
import { useNotices } from '@/hooks/use-notices'
import { useTheme } from '@/hooks/use-theme'
import { useAppStore } from '@/store'

/** Distância dos avisos até o fim da tela: acima da barra de abas. */
const TOAST_OFFSET = { bottom: 'calc(84px + env(safe-area-inset-bottom))' }

export default function App() {
  const currentMonth = monthOf(new Date())
  const [month, setMonth] = useState(currentMonth)
  const [tab, setTab] = useState<TabId>('resumo')
  const [menuOpen, setMenuOpen] = useState(false)
  const [sheet, setSheet] = useState<ActionId | 'quick' | null>(null)
  const saveFailed = useAppStore((s) => s.saveFailed)

  useTheme()
  useNotices()

  const openAction = (action: ActionId) => {
    setMenuOpen(false)
    setSheet(action)
  }
  const changeTab = (next: TabId) => {
    setTab(next)
    window.scrollTo(0, 0)
  }

  return (
    <>
      {/* Faixa atrás da barra de status do iPhone. */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-background"
      />

      <div className="mx-auto max-w-[560px] pt-[max(12px,env(safe-area-inset-top))] pr-[max(16px,env(safe-area-inset-right))] pb-32 pl-[max(16px,env(safe-area-inset-left))]">
        <AppHeader onMenu={() => setMenuOpen(true)} onAdd={() => setSheet('quick')} />
        <MonthSelector month={month} currentMonth={currentMonth} onChange={setMonth} />

        {saveFailed && (
          <p
            role="alert"
            className="mt-3 rounded-[10px] border border-destructive px-3 py-2.5 text-sm text-destructive"
          >
            Este navegador não deixou salvar os dados. Faça backup antes de fechar.
          </p>
        )}

        <main id="painel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          <section className="mt-3.5 rounded-2xl border bg-card p-[18px] shadow-sm">
            <h2 className="text-[17px] font-semibold">{TABS.find((t) => t.id === tab)!.label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Esta tela ainda está em construção.
            </p>
          </section>
        </main>
      </div>

      <BottomNav tab={tab} onChange={changeTab} />
      <SideMenu open={menuOpen} onOpenChange={setMenuOpen} onAction={openAction} />
      <BottomSheet
        open={sheet !== null}
        title={sheet === 'quick' ? 'O que você quer adicionar?' : sheet ? ACTIONS[sheet].label : ''}
        onClose={() => setSheet(null)}
      >
        {sheet === 'quick' ? (
          <QuickAdd onAction={openAction} />
        ) : (
          <p className="text-sm text-muted-foreground">Este formulário ainda está em construção.</p>
        )}
      </BottomSheet>
      <Toaster offset={TOAST_OFFSET} mobileOffset={TOAST_OFFSET} />
    </>
  )
}
