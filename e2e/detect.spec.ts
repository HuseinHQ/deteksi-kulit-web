import { expect, type Page, test } from "@playwright/test";

// Kuota tamu dihitung per IP: beri tiap tes "IP" sendiri agar tidak saling menghabiskan.
const asNewGuest = (page: Page) =>
  page.setExtraHTTPHeaders({ "x-forwarded-for": crypto.randomUUID() });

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
  await asNewGuest(page);
  await page.goto("/id/detect");
  await page.locator("#photo").setInputFiles("e2e/fixtures/skin.jpg");
  await page.getByRole("button", { name: "Analisis foto" }).click();

  // Timeout panjang: inferensi CPU, model bisa baru dimuat.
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

test("tamu dibatasi 10 deteksi per jam", async ({ page }) => {
  test.setTimeout(120_000);
  const ip = crypto.randomUUID();
  await page.goto("/id/detect");
  const analyze = async () => {
    // Entri pertama = IP palsu kiriman browser; tidak boleh memberi kuota baru.
    await page.setExtraHTTPHeaders({
      "x-forwarded-for": `${crypto.randomUUID()}, ${ip}`,
    });
    await page.locator("#photo").setInputFiles("e2e/fixtures/skin.jpg");
    await page.getByRole("button", { name: "Analisis foto" }).click();
  };
  for (let i = 0; i < 10; i++) {
    await analyze();
    await page.getByRole("button", { name: "Coba foto lain" }).click();
  }
  await analyze();
  await expect(page.getByText("Kuota tamu habis")).toBeVisible();
  await page.getByRole("link", { name: "Masuk atau daftar gratis" }).click();
  await expect(page).toHaveURL(/\/id\/login$/);
});

test("foto bisa dipotong dengan mouse dan keyboard", async ({ page }) => {
  await page.goto("/id/detect");
  await page.locator("#photo").setInputFiles("e2e/fixtures/skin.jpg"); // 800×600
  const size = () =>
    page
      .locator("form img")
      .evaluate((i) => [
        (i as HTMLImageElement).naturalWidth,
        (i as HTMLImageElement).naturalHeight,
      ]);
  await expect.poll(size).toEqual([800, 600]);

  // Mouse: dari foto utuh, tarik sudut kanan bawah ke tengah → seperempat foto
  await page.getByRole("button", { name: "Potong foto" }).click();
  await page.getByRole("button", { name: "Foto utuh" }).click();
  const corner = page.getByRole("button", { name: "Sudut kanan bawah" });
  await corner.scrollIntoViewIfNeeded();
  const frame = await page
    .getByRole("button", { name: "Pindahkan bingkai potong" })
    .boundingBox();
  const c = await corner.boundingBox();
  if (!frame || !c) throw new Error("bingkai potong tidak tampil");
  await page.mouse.move(c.x + 10, c.y + 10);
  await page.mouse.down();
  await page.mouse.move(
    c.x + 10 - frame.width / 2,
    c.y + 10 - frame.height / 2,
    { steps: 5 },
  );
  await page.mouse.up();
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect.poll(async () => (await size())[0]).toBeLessThan(410);
  const [w, h] = await size();
  expect(Math.abs(w - 400)).toBeLessThan(8);
  expect(Math.abs(h - 300)).toBeLessThan(8);

  // Keyboard: perkecil sampai batas minimum (15%) → peringatan resolusi rendah
  await page.getByRole("button", { name: "Potong foto" }).click();
  await corner.focus();
  for (let i = 0; i < 25; i++) await page.keyboard.press("ArrowLeft");
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect.poll(async () => (await size())[0]).toBe(120);
  await expect(page.getByText(/Resolusi foto ini rendah/)).toBeVisible();

  // Batal tidak mengubah foto; "Foto utuh" mengembalikan foto asli
  await page.getByRole("button", { name: "Potong foto" }).click();
  await page.getByRole("button", { name: "Foto utuh" }).click();
  await page.getByRole("button", { name: "Batal" }).click();
  expect((await size())[0]).toBe(120);
  await page.getByRole("button", { name: "Potong foto" }).click();
  await page.getByRole("button", { name: "Foto utuh" }).click();
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect.poll(size).toEqual([800, 600]);
});
