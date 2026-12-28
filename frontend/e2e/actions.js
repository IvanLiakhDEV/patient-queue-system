import { expect } from '@playwright/test';

export const button = (page, name) => page.getByRole('button', { name, exact: true });

export const submitLogin = async (page, account) => {
    await page.goto('/auth');
    await page.getByLabel('Електронна пошта').fill(account.email);
    await page.locator('input[name="password"]').fill(account.password);
    await button(page, 'Увійти').click();
};

export const login = async (page, account) => {
    await submitLogin(page, account);
    await expect(page).not.toHaveURL(/\/auth$/);
};
