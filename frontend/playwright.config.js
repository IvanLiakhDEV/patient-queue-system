import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    workers: 1,
    timeout: 60000,
    expect: { timeout: 10000 },
    use: {
        baseURL: 'http://localhost:5173',
        channel: 'chrome',
    },
    webServer: [
        {
            cwd: '../backend',
            command: 'node --import tsx index.ts',
            env: { PORT: '5011' },
            url: 'http://localhost:5011/user/me',
        },
        {
            command: 'npm run dev -- --port 5173 --strictPort',
            env: { VITE_API_URL: 'http://localhost:5011' },
            url: 'http://localhost:5173',
        },
    ],
});
