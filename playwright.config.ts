import { defineConfig } from "@playwright/test";
const baseURL = new URL(
  process.env.VITE_BASE_PATH || "/",
  "http://127.0.0.1:4173",
).href;
export default defineConfig({
  testDir: "./tests/browser",
  use: {
    baseURL,
    viewport: { width: 1280, height: 800 },
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {},
  },
  webServer: {
    command:
      "npm run build && npx --no-install vite preview --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
