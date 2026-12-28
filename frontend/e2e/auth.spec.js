import { expect } from '@playwright/test';
import { test } from './clinic.js';
import { button, login, submitLogin } from './actions.js';

const register = async (page, account) => {
    await page.goto('/auth');
    await button(page, 'Реєстрація').click();
    await page.locator('[name="firstName"]').fill('Олена');
    await page.locator('[name="lastName"]').fill('Тест');
    await page.locator('[name="email"]').fill(account.email);
    await page.locator('[name="password"]').fill(account.password);
    await button(page, 'Зареєструватися').click();
};

test('TC-08 Новий пацієнт реєструється та входить', async ({ page, clinic }) => {
    await register(page, clinic.registration);
    await expect(button(page, 'Увійти')).toBeVisible();
    await login(page, clinic.registration);
    await expect(page).toHaveURL(/\/doctors$/);
});

test('TC-09 Повторна реєстрація з тією самою поштою відхиляється', async ({ page, clinic }) => {
    await register(page, clinic.patient);
    await expect(page.getByText('Користувач з таким email вже існує')).toBeVisible();
    await expect(button(page, 'Зареєструватися')).toBeEnabled();
});

test('TC-10 Реєстрація відхиляє пароль із семи символів', async ({ page }) => {
    await register(page, { email: 'short@example.test', password: '1234567' });
    await expect(page.getByText('Пароль повинен бути не менше 8 символів')).toBeVisible();
});

test('TC-11 Неправильний пароль не відкриває доступ до талона', async ({ page, clinic }) => {
    await submitLogin(page, { ...clinic.patient, password: 'wrong-password' });
    await expect(page.getByText('Невірний пароль')).toBeVisible();
    await page.goto('/ticket');
    await expect(button(page, 'Увійти')).toBeVisible();
});

test('TC-12 Лікар не може відкрити сторінку адміністратора', async ({ page, clinic }) => {
    await login(page, clinic.doctor);
    await page.goto('/admin/doctors');
    await expect(page).toHaveURL(/\/doctor\/queue$/);
    await expect(page.getByRole('heading', { name: 'Моя черга' })).toBeVisible();
});
