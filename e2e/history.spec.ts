import { expect, test } from "@playwright/test";

// Butuh FastAPI lokal + project Supabase (akun e2e-, lihat auth.spec.ts).
test("hasil deteksi tersimpan, muncul di riwayat, lalu bisa dihapus", async ({
  page,
}) => {
  await page.goto("/id/register");
  await page.getByLabel("Nama lengkap").fill("Pengguna Riwayat");
  await page.getByLabel("Email").fill(`e2e-${Date.now()}@deteksikulit.dev`);
  await page.getByLabel("Kata sandi").fill("rahasia-e2e-123");
  await page.getByRole("button", { name: "Buat akun" }).click();
  await expect(page).toHaveURL(/\/id\/detect$/);

  await page.locator("#photo").setInputFiles("e2e/fixtures/skin.jpg");
  await page.getByRole("button", { name: "Analisis foto" }).click();
  await expect(page.getByText("Tersimpan ke riwayat.")).toBeVisible({
    timeout: 90_000,
  });

  await page.getByRole("link", { name: "Lihat detail" }).click();
  await expect(page).toHaveURL(/\/id\/history\/[0-9a-f-]{36}$/);
  const disease = await page.getByRole("heading", { level: 1 }).textContent();
  await expect(
    page.getByRole("img", { name: "Foto kulit yang dianalisis" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Kembali ke riwayat" }).click();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("main").getByText(disease ?? "")).toBeVisible();

  await page.getByRole("main").getByRole("link").first().click();
  await page.getByRole("button", { name: "Hapus" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Hapus" })
    .click();
  await expect(page).toHaveURL(/\/id\/history$/);
  await expect(page.getByText("Belum ada riwayat")).toBeVisible();
});
