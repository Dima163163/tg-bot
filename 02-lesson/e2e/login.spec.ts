import { expect, test } from '@playwright/test';

test('оператор входит и сохраняет сессию после обновления страницы', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('operator@example.test');
  await page.getByLabel('Пароль').fill('local-test-password');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByText('operator@example.test')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
});

test('при неверном пароле вход отклоняется', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('operator@example.test');
  await page.getByLabel('Пароль').fill('wrong-password');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();

  await expect(page.getByRole('alert')).toHaveText('Неверный email или пароль.');
  await expect(page).toHaveURL('/login');
  await page.goto('/');
  await expect(page).toHaveURL('/login');
});
