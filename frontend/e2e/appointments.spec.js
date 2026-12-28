import { expect } from '@playwright/test';
import { test } from './clinic.js';
import { button, login } from './actions.js';

const selectTime = async (page, patient, url) => {
    await login(page, patient);
    await page.goto(url);
    await button(page, '09:00').click();
    await expect(button(page, 'Підтвердити запис')).toBeEnabled();
};

const confirmBooking = async page => {
    await button(page, 'Підтвердити запис').click();
    await expect(page).toHaveURL(/\/appointments$/);
    await expect(page.locator('article')).toContainText('Тест E2E');
};

test('TC-13 Запис зберігається після перезавантаження і займає один слот', async ({ page, clinic }) => {
    const url = await clinic.openBooking();
    await selectTime(page, clinic.patient, url);
    await confirmBooking(page);
    await page.reload();
    await expect(page.locator('article')).toContainText('Заплановано');
    await page.goto(url);
    await expect(button(page, '09:20')).toBeVisible();
    await expect(button(page, '09:00')).toHaveCount(0);
});

test('TC-14 Скасування повертає слот та переносить запис в історію', async ({ page, clinic }) => {
    const url = await clinic.openBooking();
    await selectTime(page, clinic.patient, url);
    await confirmBooking(page);
    await button(page, 'Скасувати').click();
    await button(page, 'Так, скасувати').click();
    await expect(page.getByText('У вас поки немає запланованих записів.')).toBeVisible();
    await button(page, 'Історія').click();
    await expect(page.locator('article')).toContainText('Скасовано');
    await page.goto(url);
    await expect(button(page, '09:00')).toBeEnabled();
});

test('TC-15 Двоє пацієнтів не можуть забронювати один час', async ({ page, browser, clinic }) => {
    const url = await clinic.openBooking();
    const other = await browser.newPage();
    try {
        await selectTime(page, clinic.patient, url);
        await selectTime(other, await clinic.createUser('patient', 'Марія'), url);
        await confirmBooking(page);
        await button(other, 'Підтвердити запис').click();
        await expect(other.getByText('Слот уже зайнятий')).toBeVisible();
        await expect(button(other, '09:00')).toHaveCount(0);
        await expect(button(other, '09:20')).toBeEnabled();
        await other.goto('/appointments');
        await expect(other.getByText('У вас поки немає запланованих записів.')).toBeVisible();
    } finally {
        await other.close();
    }
});
