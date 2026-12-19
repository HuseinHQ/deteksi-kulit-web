import { expect, test } from "@playwright/test";

test("/ diarahkan ke /id dan CTA membuka halaman deteksi", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/id$/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Mulai Deteksi" })
    .first()
    .click();
  await expect(page).toHaveURL(/\/id\/detect$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Unggah foto kulit",
  );
});

test("tamu bisa mendeteksi dari foto", async ({ page }) => {
  await page.goto("/id/detect");
  await page.locator("#photo").setInputFiles("e2e/fixtures/skin.jpg");
  await page.getByRole("button", { name: "Analisis foto" }).click();

  // Timeout panjang: inferensi CPU / HF Spaces yang sedang tidur.
  await expect(
    page.getByText("Kemungkinan teratas", { exact: true }),
  ).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/^\d+%$/)).toHaveCount(3);
  await expect(page.getByText("Hasil ini tidak disimpan.")).toBeVisible();

  await page.getByRole("button", { name: "Coba foto lain" }).click();
  await expect(
    page.getByText("Hasil analisis akan muncul di sini"),
  ).toBeVisible();
});

test("file bukan gambar ditolak", async ({ page }) => {
  await page.goto("/id/detect");
  await page.locator("#photo").setInputFiles({
    name: "catatan.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bukan gambar"),
  });
  await expect(page.getByText("Analisis gagal")).toBeVisible();
});

test("gambar bisa ditempel dengan Ctrl+V", async ({ page }) => {
  await page.goto("/id/detect");
  // Simulasi paste screenshot: clipboard berisi satu file PNG
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r));
    const data = new DataTransfer();
    data.items.add(
      new File([blob as Blob], "paste.png", { type: "image/png" }),
    );
    window.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data }));
  });
  await expect(
    page.getByRole("button", { name: "Analisis foto" }),
  ).toBeVisible();
});
