import { Menu, Plus } from 'lucide-react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'

export function AppHeader({ onMenu, onAdd }: { onMenu: () => void; onAdd: () => void }) {
  return (
    <header className="flex items-center gap-1">
      <Button variant="ghost" className="size-11" aria-label="Abrir menu" onClick={onMenu}>
        <Menu className="size-6" />
      </Button>
      <h1 className="flex flex-1 items-center justify-center gap-2 text-xl font-bold tracking-tight">
        <Logo className="size-[30px] shrink-0 drop-shadow-[0_3px_6px_rgba(37,99,235,.35)]" />
        Minhas contas
      </h1>
      <Button
        className="size-11 rounded-xl shadow-[0_6px_14px_-6px_rgba(37,99,235,.7)]"
        aria-label="Adicionar"
        onClick={onAdd}
      >
        <Plus className="size-6" />
      </Button>
    </header>
  )
}
