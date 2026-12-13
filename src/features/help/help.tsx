import { Button } from '@/components/ui/button'
import { useApp } from '@/features/app-context'

const TOPICS = [
  [
    'Resumo',
    'Mostra quanto sobra no mês e quanto dá para gastar por dia. As próximas contas aparecem com o botão Pagar.',
  ],
  [
    'Contas',
    'O que se repete todo mês. Toque no círculo quando pagar. Existem três tipos: fixa, parcelada (tem fim) e limite (um teto para algo que varia, como gasolina).',
  ],
  [
    'Gastos',
    'O que você gasta no dia a dia. Toque no + no topo e escolha Gasto. Use a busca para achar qualquer gasto de qualquer mês.',
  ],
  [
    'Carro',
    'Parcela, seguro, gasolina, manutenção e ganhos do Uber. Em cada abastecimento você marca quem pagou e para que foi. Só o que você pagou desconta da sua sobra.',
  ],
  [
    'Abastecimentos da namorada',
    'Na aba Carro, toque em Enviar link. Ela preenche o formulário e te manda a mensagem pelo WhatsApp. Você copia a mensagem e toca em Colar mensagem.',
  ],
  [
    'Avisos de vencimento',
    'No menu, toque em Avisos no Calendário. As contas com dia de vencimento viram eventos no Calendário do iPhone, com alerta.',
  ],
  [
    'Metas',
    'Dinheiro que você separa para um objetivo. O valor guardado sai da sobra do mês, como se fosse uma conta.',
  ],
  [
    'Meses',
    'Use as setas no topo para ver outros meses. Cada mês guarda o que foi pago e gasto nele.',
  ],
  ['Errou algo?', 'Depois de salvar, pagar ou excluir, aparece um aviso com o botão Desfazer.'],
]

export function Help({ close }: { close: () => void }) {
  const { setTouring } = useApp()

  return (
    <div>
      {TOPICS.map(([title, text]) => (
        <div key={title}>
          <h3 className="mt-3.5 mb-0.5 text-[15px] font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      ))}
      <Button
        variant="outline"
        className="mt-4 h-11 w-full"
        onClick={() => {
          close()
          setTouring(true)
        }}
      >
        Ver as boas-vindas de novo
      </Button>
    </div>
  )
}
