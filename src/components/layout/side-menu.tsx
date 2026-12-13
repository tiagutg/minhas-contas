import { Monitor, Moon, Sun, X } from 'lucide-react'
import { IconBadge } from '@/components/icon-badge'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'
import { ACTIONS, type ActionId } from './actions'

const GROUPS: { title: string; actions: ActionId[] }[] = [
  {
    title: 'Adicionar',
    actions: ['addVar', 'addGas', 'addUber', 'addFixed', 'addExtra', 'addGoal'],
  },
  { title: 'Ajustes', actions: ['salary', 'carCfg'] },
  { title: 'Dados', actions: ['export', 'icsDlg', 'backup'] },
  { title: 'Ajuda', actions: ['help'] },
]

const THEMES = [
  { id: 'auto', label: 'Auto', icon: Monitor },
  { id: 'light', label: 'Claro', icon: Sun },
  { id: 'dark', label: 'Escuro', icon: Moon },
] as const

function GroupTitle({ children }: { children: string }) {
  return <p className="px-2.5 pt-3.5 pb-1 text-xs font-medium text-muted-foreground">{children}</p>
}

function ThemePicker() {
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)

  return (
    <div
      role="group"
      aria-label="Tema"
      className="mx-1.5 my-1 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
    >
      {THEMES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={theme === id}
          onClick={() => setTheme(id)}
          className={cn(
            'flex min-h-[42px] items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-medium text-muted-foreground',
            theme === id && 'bg-card text-foreground shadow-sm',
          )}
        >
          <Icon className="size-4 shrink-0" />
          {label}
        </button>
      ))}
    </div>
  )
}

export function SideMenu({
  open,
  onOpenChange,
  onAction,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAction: (action: ActionId) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        showCloseButton={false}
        aria-describedby={undefined}
        className="gap-0 overflow-y-auto px-3 pt-[max(16px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] data-[side=left]:w-[min(300px,84vw)]"
      >
        <div className="mb-1.5 flex items-center gap-2.5 border-b px-1.5 pt-1 pb-3">
          <Logo className="size-[38px] shrink-0" />
          <SheetTitle className="flex-1 text-[17px] font-bold">Minhas contas</SheetTitle>
          <Button
            variant="ghost"
            className="size-11"
            aria-label="Fechar menu"
            onClick={() => onOpenChange(false)}
          >
            <X className="size-[22px]" />
          </Button>
        </div>

        {GROUPS.map(({ title, actions }) => (
          <div key={title} className="flex flex-col">
            {title === 'Dados' && (
              <>
                <GroupTitle>Aparência</GroupTitle>
                <ThemePicker />
              </>
            )}
            <GroupTitle>{title}</GroupTitle>
            {actions.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onAction(id)}
                className="flex min-h-[50px] w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-[15px] font-medium hover:bg-muted active:bg-muted"
              >
                <IconBadge icon={ACTIONS[id].icon} color={ACTIONS[id].color} />
                {ACTIONS[id].label}
              </button>
            ))}
          </div>
        ))}

        <p className="mt-auto px-2.5 pt-4 text-[13px] text-muted-foreground">
          Seus dados ficam só neste aparelho, neste navegador.
        </p>
      </SheetContent>
    </Sheet>
  )
}
