import { expect } from '@playwright/test';
import { test } from './clinic.js';
import { button, login } from './actions.js';

test('TC-16 Пацієнт не бачить чужий талон', async ({ page, clinic }) => {
    await clinic.addTicket(await clinic.createUser('patient', 'Марія'), 1);
    await login(page, clinic.patient);
    await page.goto('/ticket');
    await expect(page.getByText('На сьогодні активних талонів немає')).toBeVisible();
    await expect(page.locator('article')).toHaveCount(0);
});

test('TC-17 Перший талон у черзі має позицію 1 незалежно від номера', async ({ page, clinic }) => {
    await clinic.addTicket(clinic.patient, 8);
    await login(page, clinic.patient);
    await page.goto('/ticket');
    await expect(page.getByText('№ 08', { exact: true })).toBeVisible();
    await expect(page.getByText('Позиція в черзі').locator('..')).toContainText('1');
    await expect(page.getByText('Ви наступні')).toBeVisible();
});

test('TC-18 Завершення останнього прийому оновлює талон та історію пацієнта', async ({ page, clinic }) => {
    await clinic.addTicket(clinic.patient, 1);
    await login(page, clinic.doctor);
    await button(page, 'Викликати наступного').click();
    await button(page, 'Завершити прийом').click();
    await expect(page.getByText('Чергу на сьогодні завершено')).toBeVisible();
    await button(page, 'Відкрити меню профілю').click();
    await page.getByText('Вийти з акаунта').click();
    await expect(page).toHaveURL(/\/auth$/);
    await login(page, clinic.patient);
    await page.goto('/ticket');
    await expect(page.locator('article')).toContainText('Прийом завершено');
    await expect(page.getByText('Позиція в черзі')).toHaveCount(0);
    await page.goto('/appointments');
    await button(page, 'Історія').click();
    await expect(page.locator('article')).toContainText('Завершено');
});
