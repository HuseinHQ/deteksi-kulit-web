import { expect, test } from "@playwright/test";

test("halaman evaluasi menampilkan metrik dan confusion matrix", async ({
  page,
}) => {
  await page.goto("/id");
  await page.getByRole("link", { name: "Lihat evaluasi model" }).click();
  await expect(page).toHaveURL(/\/id\/evaluation$/);

  // Dihitung web dari confusion matrix; harus sama dengan evaluate_model.py (sklearn)
  await expect(page.getByText("73,6%", { exact: true })).toBeVisible();
  await expect(page.getByText("54,5%", { exact: true })).toBeVisible();
  await expect(page.getByText("53,9%", { exact: true })).toBeVisible();

  const [perDisease, matrix] = await page.getByRole("table").all();
  await expect(perDisease.locator("tbody tr")).toHaveCount(23);
  await expect(perDisease.locator("tbody tr").first()).toContainText(
    "Jamur Kuku",
  );
  await expect(matrix.locator("tbody td")).toHaveCount(23 * 23);

  await page.goto("/en/evaluation");
  await expect(page.getByText("73.6%", { exact: true })).toBeVisible();
});
