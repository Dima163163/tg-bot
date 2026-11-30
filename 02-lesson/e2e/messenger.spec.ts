import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('operator@example.test');
  await page.getByLabel('Пароль').fill('local-test-password');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('оператор видит список клиентов', async ({ page }) => {
  const clients = page.getByLabel('Список клиентов');
  await expect(clients.getByRole('button', { name: /E2E Анна Тестова/ })).toBeVisible();
  await expect(clients.getByRole('button', { name: /E2E Борис Тестов/ })).toBeVisible();
});

test('при выборе клиента отображаются его сообщения и ответ бота', async ({ page }) => {
  const clients = page.getByLabel('Список клиентов');
  const conversation = page.getByRole('region', { name: 'Выбранный диалог' });

  await clients.getByRole('button', { name: /E2E Анна Тестова/ }).click();
  await expect(conversation.getByRole('heading', { name: 'E2E Анна Тестова' })).toBeVisible();
  await expect(conversation.getByText('E2E Анна: здравствуйте')).toBeVisible();
  await expect(conversation.getByText('E2E Анна: ответ бота')).toBeVisible();

  await clients.getByRole('button', { name: /E2E Борис Тестов/ }).click();
  await expect(conversation.getByRole('heading', { name: 'E2E Борис Тестов' })).toBeVisible();
  await expect(conversation.getByText('E2E Борис: вопрос')).toBeVisible();
  await expect(conversation.getByText('E2E Борис: ответ бота')).toBeVisible();
  await expect(conversation.getByText('E2E Анна: здравствуйте')).toHaveCount(0);
  await expect(conversation.getByText('E2E Анна: ответ бота')).toHaveCount(0);
});

test('поиск фильтрует список клиентов по имени', async ({ page }) => {
  const clients = page.getByLabel('Список клиентов');
  await expect(clients.getByRole('button', { name: /E2E Борис Тестов/ })).toBeVisible();
  await page.getByRole('textbox', { name: 'Найти клиента' }).fill('E2E Анна');
  await expect(clients.getByRole('button', { name: /E2E Анна Тестова/ })).toBeVisible();
  await expect(clients.getByRole('button', { name: /E2E Борис Тестов/ })).toHaveCount(0);
});
