import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, Note } from '@/features/forms/fields'
import { FormShell } from '@/features/forms/form-shell'
import { inputClass } from '@/features/forms/input-class'
import type { SheetProps } from '@/features/sheet-types'
import { restoreBackup } from '@/domain/edits'
import { ymd } from '@/domain/months'
import { download } from '@/lib/download'
import { appStore, useAppStore } from '@/store'

export function BackupForm({ close }: Pick<SheetProps<'backup'>, 'close'>) {
  const update = useAppStore((s) => s.update)
  const [text, setText] = useState('')
  const [copy, setCopy] = useState('Copiar texto')

  const markBackup = () => update((d) => void (d.lastBackup = Date.now()))
  // Lê direto da store para incluir a data do backup recém-marcada.
  const current = () => JSON.stringify(appStore.getState().data)

  const saveFile = () => {
    markBackup()
    download(`backup-minhas-contas-${ymd(new Date())}.json`, current(), 'application/json')
  }
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(current())
      setCopy('Copiado')
      markBackup()
    } catch {
      setCopy('Não deu para copiar')
    }
  }

  return (
    <FormShell onClose={close} onSave={() => restoreBackup(text)} saveLabel="Restaurar">
      <Note>
        Seus dados ficam só neste aparelho. Guarde um backup de vez em quando, e sempre antes de
        trocar de celular.
      </Note>
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Button type="button" variant="outline" className="h-11" onClick={saveFile}>
          Salvar arquivo
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={copyText}>
          {copy}
        </Button>
      </div>
      <Field label="Restaurar de um arquivo">
        <input
          type="file"
          accept=".json,application/json,text/plain"
          className={inputClass}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (file) setText(await file.text())
          }}
        />
      </Field>
      <Field label="Ou cole o texto do backup">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Cole aqui"
          className={`${inputClass} min-h-[90px] font-mono text-[13px]`}
        />
      </Field>
      <Note>Restaurar substitui todos os dados atuais.</Note>
    </FormShell>
  )
}
