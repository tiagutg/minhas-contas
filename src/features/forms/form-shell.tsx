import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import type { Edit } from '@/domain/edits'
import { useAppStore } from '@/store'

/** Rodapé e envio comuns a todos os formulários. */
export function FormShell({
  onSave,
  onDelete,
  onClose,
  saveLabel = 'Salvar',
  children,
}: {
  onSave: () => Edit
  onDelete?: () => Edit
  onClose: () => void
  saveLabel?: string
  children: ReactNode
}) {
  const change = useAppStore((s) => s.change)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const run = (result: Edit) => {
    if ('error' in result) return setError(result.error)
    change(result.message, result.apply)
    onClose()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    run(onSave())
  }

  return (
    <form noValidate onSubmit={submit}>
      {children}
      <p role="alert" className="mb-2 min-h-[1em] text-sm text-destructive">
        {error}
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        {onDelete && (
          <Button
            type="button"
            variant="outline"
            className="h-11 text-destructive"
            onClick={() => (confirming ? run(onDelete()) : setConfirming(true))}
          >
            {confirming ? 'Toque de novo para confirmar' : 'Excluir'}
          </Button>
        )}
        <span className="flex-1" />
        <Button type="button" variant="outline" className="h-11 px-4" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" className="h-11 px-4">
          {saveLabel}
        </Button>
      </div>
    </form>
  )
}
