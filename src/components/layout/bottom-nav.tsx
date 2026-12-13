import { cn } from '@/lib/utils'
import { TABS, type TabId } from './tabs'

export function BottomNav({ tab, onChange }: { tab: TabId; onChange: (tab: TabId) => void }) {
  return (
    <nav
      role="tablist"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/90 px-[max(6px,calc(50%-280px))] pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-lg"
    >
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`tab-${id}`}
          aria-selected={tab === id}
          aria-controls="painel"
          onClick={() => onChange(id)}
          className={cn(
            'flex min-h-14 flex-col items-center justify-center gap-[3px] rounded-xl text-xs font-medium text-muted-foreground',
            tab === id && 'font-semibold text-primary',
          )}
        >
          <span
            className={cn(
              'grid place-items-center rounded-full px-3.5 py-1 transition-colors',
              tab === id && 'bg-primary/15',
            )}
          >
            <Icon className="size-[22px]" />
          </span>
          {label}
        </button>
      ))}
    </nav>
  )
}
