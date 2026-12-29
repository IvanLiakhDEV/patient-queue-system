import { expect } from '@playwright/test';
import { test } from './clinic.js';
import { button, login } from './actions.js';

test('TC-19 Однакові номери кабінетів дозволені лише на різних поверхах', async ({ page, clinic }) => {
    await login(page, await clinic.createUser('admin', 'Адміністратор'));
    await button(page, 'Додати лікаря').click();
    await page.locator('#firstName').fill('Олег');
    await page.locator('#lastName').fill('Тест');
    await page.locator('#email').fill(clinic.registration.email);
    await page.locator('#password').fill(clinic.registration.password);
    await page.locator('#specialty').click();
    await page.getByRole('option', { name: 'Терапевт', exact: true }).click();
    await page.locator('#cabinet').fill(clinic.cabinet);
    await page.locator('#floor').fill('E2E');

    const response = page.waitForResponse(r => r.url().endsWith('/admin/doctors') && r.request().method() === 'POST');
    await button(page, 'Створити').click();
    expect((await response).status()).toBe(409);
    await expect(page.getByText('Цей кабінет на вказаному поверсі вже зайнятий іншим лікарем')).toBeVisible();

    await page.locator('#floor').fill('E2E-2');
    await button(page, 'Створити').click();
    await expect(page.getByText('Лікаря додано')).toBeVisible();
});
