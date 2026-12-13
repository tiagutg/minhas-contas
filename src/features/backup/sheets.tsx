import { BackupForm } from '@/features/backup/backup-form'
import { Help } from '@/features/help/help'
import type { SheetRegistry } from '@/features/sheet-types'

export const extraSheets: SheetRegistry = {
  backup: { title: () => 'Backup e restaurar', render: (p) => <BackupForm {...p} /> },
  help: { title: () => 'Como usar', render: ({ close }) => <Help close={close} /> },
}
