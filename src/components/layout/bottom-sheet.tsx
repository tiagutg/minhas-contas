import type { ReactNode } from 'react'
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer'

/** Folha que sobe de baixo, usada por menus e formulários. */
export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerContent aria-describedby={undefined} className="mx-auto max-w-[520px]">
        <div className="overflow-y-auto px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
          <DrawerTitle className="mb-3.5 text-[19px] font-bold">{title}</DrawerTitle>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
