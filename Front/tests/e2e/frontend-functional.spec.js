const { test, expect } = require('@playwright/test');

async function login(page, userType = 'user') {
  await page.goto('/login');
  await page.fill('#username', userType);
  await page.fill('#password', userType);
  await page.click('#login-button');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(() => {
    localStorage.clear();
  });
});

test('1) permite login com usuario comum', async ({ page }) => {
  await login(page, 'user');
  await expect(page.getByText('Bem-vindo ao Oracclum, Usuário!')).toBeVisible();
});

test('2) permite login com admin', async ({ page }) => {
  await login(page, 'admin');
  await expect(page.getByText('Bem-vindo ao Oracclum, Administrador!')).toBeVisible();
});

test('3) mostra erro ao tentar login invalido', async ({ page }) => {
  await page.fill('#username', 'foo');
  await page.fill('#password', 'bar');
  await page.click('#login-button');
  await expect(page.getByText('Usuário ou senha incorretos')).toBeVisible();
});

test('4) usuario consegue enviar uma pergunta com sucesso', async ({ page }) => {
  await login(page, 'user');
  await page.fill('.question-input', 'Qual e o melhor Zelda para comecar?');
  await page.click('.submit-button');
  await expect(page.getByText('Sua pergunta foi enviada com sucesso!')).toBeVisible();
});

test('5) valida mensagem de erro quando pergunta esta vazia', async ({ page }) => {
  await login(page, 'user');
  await page.click('.submit-button');
  await expect(page.getByText('Por favor, digite uma pergunta.')).toBeVisible();
});

test('6) navega da Home para Perguntas Respondidas', async ({ page }) => {
  await login(page, 'user');
  await page.getByRole('button', { name: 'Ver perguntas respondidas' }).click();
  await expect(page.getByRole('heading', { name: 'Perguntas Respondidas' })).toBeVisible();
});

test('7) admin visualiza botao de administrar perguntas', async ({ page }) => {
  await login(page, 'admin');
  await expect(page.getByRole('button', { name: 'Administrar perguntas' })).toBeVisible();
});

test('8) admin responde pergunta pendente no painel', async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(() => {
    localStorage.setItem(
      'oracclum_questions',
      JSON.stringify([
        {
          _id: 'q-1',
          text: 'Como conseguir a Master Sword?',
          createdAt: new Date().toISOString(),
          answered: false
        }
      ])
    );
  });

  await login(page, 'admin');
  await page.getByRole('button', { name: 'Administrar perguntas' }).click();

  page.on('dialog', async (dialog) => {
    await dialog.accept();
  });

  await page.fill('.answer-textarea', 'Voce precisa concluir os templos iniciais.');
  await page.getByRole('button', { name: 'Responder' }).click();
  await expect(page.getByText('Voce precisa concluir os templos iniciais.')).toBeVisible();
});

test('9) filtro de busca funciona na tela de perguntas respondidas', async ({ page }) => {
  await page.goto('/login');
  await page.evaluate(() => {
    localStorage.setItem(
      'oracclum_questions',
      JSON.stringify([
        {
          _id: 'q-2',
          text: 'Onde fica Kakariko?',
          answer: 'Fica ao leste do castelo.',
          createdAt: new Date().toISOString(),
          answered: true
        }
      ])
    );
  });

  await login(page, 'user');
  await page.getByRole('button', { name: 'Ver perguntas respondidas' }).click();
  await page.fill('.search-input', 'Kakariko');
  await expect(page.getByText('Onde fica Kakariko?')).toBeVisible();
});

test('10) logout redireciona para a tela de login', async ({ page }) => {
  await login(page, 'user');
  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(page.getByText('Entre para acessar o sistema')).toBeVisible();
});
