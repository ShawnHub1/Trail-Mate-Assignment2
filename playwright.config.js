import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "npm start",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        DATABASE_URL: "",
        HOST: "127.0.0.1",
        PORT: "3100",
        NODE_ENV: "test",
        COOKIE_PASSWORD: "playwright-cookie-secret-value-at-least-32-chars",
        JWT_SECRET: "playwright-jwt-secret-value-at-least-32-characters",
        CORS_ORIGINS: "http://127.0.0.1:5173",
      },
    },
    {
      command: "node node_modules/vite/bin/vite.js dev --host 127.0.0.1 --port 5173",
      url: "http://127.0.0.1:5173",
      cwd: "Trail_Mate-svelte",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: {
        API_BASE_URL: "http://127.0.0.1:3100",
      },
    },
  ],
});
