import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("new task appears", async ({ page }) => {
  await page.setContent(await readFile("tasks.html", "utf8"));
  await expect(page.getByRole("listitem")).toHaveCount(0);
  // Fill Task with "Book room" and click Add.
  // Assert the list item contains exactly the submitted title.
});
