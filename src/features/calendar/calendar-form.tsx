import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Note, Segmented } from '@/features/forms/fields'
import { buildICS, type AlertTime } from '@/domain/ics'
import { download } from '@/lib/download'
import { useAppStore } from '@/store'

export function CalendarForm() {
  const data = useAppStore((s) => s.data)
  const [alert, setAlert] = useState<AlertTime>('prev')
  const count = data.fixed.filter((f) => !f.until && f.kind !== 'limite' && +f.due > 0).length

  const openCalendar = () => {
    location.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(buildICS(data, alert))}`
  }
  const saveFile = () =>
    download('minhas-contas-vencimentos.ics', buildICS(data, alert), 'text/calendar')

  return (
    <div>
      <Note>
        Cria no Calendário do iPhone um evento para cada conta com dia de vencimento, repetindo todo
        mês, com alerta. Contas com dia de vencimento: {count}.
      </Note>
      <Segmented
        label="Quando avisar"
        value={alert}
        onChange={setAlert}
        options={[
          ['prev', 'Dia anterior, 9h'],
          ['same', 'No dia, 9h'],
        ]}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Button className="h-11" onClick={openCalendar}>
          Abrir no Calendário
        </Button>
        <Button variant="outline" className="h-11" onClick={saveFile}>
          Salvar arquivo
        </Button>
      </div>
      <p className="mt-3 text-[13px] text-muted-foreground">
        Se o primeiro botão não abrir o Calendário, use Salvar arquivo, salve em Arquivos e toque no
        arquivo. Se mudar valores ou datas, apague os eventos antigos e gere de novo.
      </p>
    </div>
  )
}
