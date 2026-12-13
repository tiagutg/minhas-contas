import { useEffect } from 'react'
import { toast } from 'sonner'
import { useAppStore } from '@/store'

const TOAST_ID = 'aviso'

/** Mostra o aviso de cada mudança da store, com o botão Desfazer. */
export function useNotices() {
  const notice = useAppStore((s) => s.notice)
  const undo = useAppStore((s) => s.undo)

  useEffect(() => {
    if (!notice) {
      toast.dismiss(TOAST_ID)
      return
    }
    toast(notice.message, {
      id: TOAST_ID,
      duration: 5000,
      action: { label: 'Desfazer', onClick: undo },
    })
  }, [notice, undo])
}
