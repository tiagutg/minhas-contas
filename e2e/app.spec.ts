import { expect, test, type Page } from '@playwright/test'

/** Abre o app já configurado, com salário de R$ 3.000 e uma conta de internet. */
async function openConfigured(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('minhas-contas-v1')) return
    const hist = (amount: number) => [{ from: '0000-00', amount }]
    localStorage.setItem(
      'minhas-contas-v1',
      JSON.stringify({
        v: 3,
        salHist: hist(3000),
        onboarded: true,
        since: Date.now(),
        car: { name: 'Meu carro', partner: 'Ana' },
        fixed: [
          {
            id: 'net',
            name: 'Internet',
            kind: 'fixa',
            due: '10',
            from: '2020-01',
            hist: hist(100),
          },
        ],
        months: {},
      }),
    )
  })
  await page.goto('./')
}

const hero = (page: Page) => page.getByTestId('sobra')

test('passa pelas boas-vindas', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Começar' }).click()
  await page.getByRole('textbox', { name: 'Salário' }).fill('3000')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: '+ Internet' }).click()
  await page.getByRole('textbox', { name: 'Valor' }).first().fill('100')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Ir para o app' }).click()
  await expect(hero(page)).toHaveText(/2\.900,00/)

  await page.reload()
  await expect(hero(page)).toHaveText(/2\.900,00/)
})

test('lança um gasto', async ({ page }) => {
  await openConfigured(page)
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click()
  await page.getByRole('button', { name: /^Gasto/ }).click()
  await page.getByRole('textbox', { name: 'Valor' }).fill('25,50')
  await page.getByRole('button', { name: 'Salvar gasto' }).click()
  await expect(hero(page)).toHaveText(/2\.874,50/)

  await page.getByRole('tab', { name: 'Gastos' }).click()
  await expect(page.getByTestId('resumo-gastos')).toContainText('1 gasto')
})

test('paga uma conta e desfaz', async ({ page }) => {
  await openConfigured(page)
  await page.getByRole('button', { name: 'Pagar' }).click()
  await expect(page.getByText('Tudo pago neste mês')).toBeVisible()
  await expect(page.getByText('Internet marcada como paga')).toBeVisible()

  await page.getByRole('button', { name: 'Desfazer' }).click()
  await expect(page.getByRole('button', { name: 'Pagar' })).toBeVisible()
})

test('recebe o abastecimento da namorada pela mensagem colada', async ({ page }) => {
  await openConfigured(page)
  await page.goto('./#abastecer')
  await page.getByRole('textbox', { name: 'Valor' }).fill('80')
  await page.getByRole('button', { name: 'Copiar mensagem' }).click()
  await expect(page.getByRole('button', { name: /Copiado/ })).toBeVisible()
  const message = await page.evaluate(() => navigator.clipboard.readText())
  expect(message).toContain('MC1.')

  await page.goto('./')
  await page.getByRole('tab', { name: 'Carro' }).click()
  await page.getByRole('button', { name: 'Colar mensagem' }).click()
  await page.getByRole('textbox', { name: 'Mensagem' }).fill(message)
  await page.getByRole('button', { name: 'Lançar' }).click()
  await expect(page.getByText('Ana pagou')).toBeVisible()

  await page.getByRole('button', { name: 'Colar mensagem' }).click()
  await page.getByRole('textbox', { name: 'Mensagem' }).fill(message)
  await page.getByRole('button', { name: 'Lançar' }).click()
  await expect(page.getByRole('alert')).toHaveText('Esse abastecimento já foi lançado.')
})

test('abre sem internet depois da primeira visita', async ({ page, context }) => {
  await openConfigured(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(hero(page)).toHaveText(/2\.900,00/)
})
