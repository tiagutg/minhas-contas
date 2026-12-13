# Minhas Contas

App para organizar as finanças do mês direto no celular. Funciona como PWA: dá para adicionar à tela de início do iPhone e usar em tela cheia, inclusive sem internet.

## Funcionalidades

- Boas-vindas guiadas na primeira abertura
- Resumo do mês com a sobra, o quanto dá para gastar por dia e as próximas contas com botão de pagar
- Destaque para contas atrasadas e que vencem nos próximos dias
- Contas fixas com dia de vencimento e marcação de pago a cada mês
- Contas parceladas, mostrando quantas parcelas faltam e quando a sobra aumenta
- Limites de gasto (ex.: gasolina) com acompanhamento do quanto resta
- Gastos por categoria, com lançamento rápido e busca em todos os meses
- Rendas extras
- Aba Carro: parcela, seguro, gasolina por uso e por quem pagou, manutenção pendente, consumo e ganhos do Uber cobrindo os custos
- Metas de economia com depósitos e retiradas
- Desfazer depois de salvar, pagar ou excluir
- Exportação do mês para planilha (CSV)
- Histórico por mês e gráfico da sobra dos últimos meses
- Contas variáveis (luz, água), com o valor real informado na hora de pagar, e contas anuais (IPVA, licenciamento)
- Previsão da sobra dos próximos 6 meses, mostrando quando parcelas começam e terminam
- Meta semanal do Uber para cobrir os custos do carro
- Formulário separado (`#abastecer`) para outra pessoa enviar abastecimentos pelo WhatsApp, importados por código
- Avisos de vencimento no Calendário do iPhone (arquivo .ics com alertas)
- Lembrete de backup e pedido de armazenamento persistente
- Tema claro, escuro ou automático
- Backup e restauração dos dados por arquivo ou texto

## Privacidade

Os dados ficam salvos apenas no navegador do aparelho (localStorage). Nada é enviado para servidor.

## Tecnologias

React e TypeScript com Vite, Tailwind CSS e shadcn/ui. A versão anterior, em HTML, CSS e JavaScript puros, está em `legacy/` como referência durante a migração.

## Como rodar

Precisa do Node.js 22 ou mais novo.

```bash
npm install
npm run dev
```

## Testes

```bash
npm test          # domínio, store e telas (Vitest)
npm run test:e2e  # fluxos completos no navegador (Playwright)
```

Fora do CI, os testes de navegador usam o Microsoft Edge instalado.

## Publicação

A cada push na `main`, o GitHub Actions roda lint e testes, gera o build e publica no GitHub Pages.
