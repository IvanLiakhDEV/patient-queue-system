import { expect } from '@playwright/test';
import { test } from './clinic.js';

const button = (page, name) => page.getByRole('button', { name, exact: true });

const login = async (page, account) => {
    await page.goto('/auth');
    await page.getByLabel('Електронна пошта').fill(account.email);
    await page.locator('input[name="password"]').fill(account.password);
    await button(page, 'Увійти').click();
    await expect(page).not.toHaveURL(/\/auth$/);
};

test('TC-01 Гість не може відкрити чергу лікаря', async ({ page }) => {
    await page.goto('/doctor/queue');
    await expect(button(page, 'Увійти')).toBeVisible();
    await expect(page).toHaveURL(/\/auth$/);
});

test('TC-02 Форма відхиляє некоректну адресу', async ({ page }) => {
    await page.goto('/auth');
    await page.getByLabel('Електронна пошта').fill('invalid');
    await button(page, 'Увійти').click();
    await expect(page.getByText('Некоректна адреса електронної пошти')).toBeVisible();
});

test('TC-03 Пацієнт не має доступу до черги лікаря', async ({ page, clinic }) => {
    await login(page, clinic.patient);
    await page.goto('/doctor/queue');
    await expect(page).toHaveURL(/\/doctors$/);
    await expect(button(page, 'Викликати наступного')).toHaveCount(0);
});

test('TC-04 Вихід на мобільному пристрої завершує сесію', async ({ page, clinic }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await login(page, clinic.doctor);
    await button(page, 'Відкрити меню профілю').click();
    await page.getByText('Вийти з акаунта').click();
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto('/doctor/queue');
    await expect(button(page, 'Увійти')).toBeVisible();
});

test('TC-05 У порожній черзі немає кнопки виклику', async ({ page, clinic }) => {
    await login(page, clinic.doctor);
    await expect(page.getByText('На сьогодні немає талонів')).toBeVisible();
    await expect(button(page, 'Викликати наступного')).toHaveCount(0);
});

test('TC-06 Неявку можна скасувати або підтвердити', async ({ page, clinic }) => {
    await clinic.addTicket(clinic.patient, 1);
    await login(page, clinic.doctor);
    await button(page, 'Викликати наступного').click();
    await button(page, 'Неявка').click();
    await button(page, 'Скасувати').click();
    await expect(page.getByText('Викликано', { exact: true })).toBeVisible();
    await button(page, 'Неявка').click();
    await button(page, 'Позначити неявку').click();
    await expect(page.getByText('Чергу на сьогодні завершено')).toBeVisible();
    await page.reload();
    await page.locator('summary').click();
    await expect(page.locator('article')).toContainText('Неявка');
});

test('TC-07 Пацієнт бачить позицію, час очікування та автоматичний виклик', async ({ page, browser, clinic }) => {
    test.setTimeout(90000);
    const first = await clinic.createUser('patient', 'Іван');
    await clinic.addTicket(clinic.patient, 3);
    await clinic.addTicket(first, 1);
    await login(page, clinic.patient);
    await page.goto('/ticket');
    await expect(page.getByText('20 хв', { exact: true })).toBeVisible();
    await expect(page.getByText('Позиція в черзі').locator('..')).toContainText('2');

    const doctor = await browser.newPage();
    try {
        await login(doctor, clinic.doctor);
        await button(doctor, 'Викликати наступного').click();
        const current = doctor.locator('article').filter({ hasText: 'Викликано' });
        await expect(current).toContainText('№ 01');
        await button(doctor, 'Завершити прийом').click();
        await expect(current).toContainText('№ 03');
        await page.bringToFront();
        await expect(page.getByText('Вас викликано', { exact: true })).toBeVisible({ timeout: 40000 });
        await expect(page.getByText('Позиція в черзі')).toHaveCount(0);
    } finally {
        await doctor.close();
    }
});
