import { defineConfig } from "@playwright/test";

// E2E butuh FastAPI lokal di INFERENCE_API_URL (lihat AGENTS.md → Testing).
// BASE_URL bisa diisi untuk menguji server yang sudah jalan.
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "e2e",
  use: { baseURL },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "bun dev", url: baseURL, reuseExistingServer: true },
});
