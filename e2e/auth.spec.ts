import { expect, test } from "@playwright/test";

// Membuat akun sungguhan di project Supabase (prefix e2e-, hapus berkala via SQL).
test("daftar, keluar, lalu masuk lagi", async ({ page }) => {
  const email = `e2e-${Date.now()}@deteksikulit.dev`;
  const password = "rahasia-e2e-123";

  await page.goto("/id/register");
  await page.getByLabel("Nama lengkap").fill("Pengguna E2E");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Buat akun" }).click();

  await expect(page).toHaveURL(/\/id\/detect$/);
  const logout = page.getByRole("button", { name: "Keluar" });
  await expect(logout).toBeVisible();

  await logout.click();
  await expect(page).toHaveURL(/\/id$/);
  await page.getByRole("link", { name: "Masuk" }).click();

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Kata sandi").fill("salah-sekali");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.getByText("Email atau kata sandi salah.")).toBeVisible();

  await page.getByLabel("Kata sandi").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/id\/detect$/);
  await expect(page.getByRole("button", { name: "Keluar" })).toBeVisible();
});
