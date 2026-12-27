import { stat } from "fs/promises";
import { fileURLToPath } from "url";
import { test, expect } from "@playwright/test";
import getFixtureURL from "../playwright.getFixtureUrl";
const fixtureURL = getFixtureURL(import.meta.url);
const markdownPath = fileURLToPath(new URL("README.mdx", import.meta.url));

test.describe("varying a hook", () => {
  test("it does not write to the markdown file when visited", async ({
    page
  }) => {
    const { mtimeMs } = await stat(markdownPath);
    await page.goto(fixtureURL);
    expect((await stat(markdownPath)).mtimeMs).toBe(mtimeMs);
  });

  test.describe("when no content editor cookie is set", () => {
    test("it shows a default experience", async ({ page }) => {
      await page.goto(fixtureURL);
      await expect(page.locator("body")).not.toHaveAttribute(
        "data-design-mode"
      );
    });
  });

  test.describe("when a content editor cookie is set", () => {
    test.beforeEach(async ({ page }) => {
      await page.context().addCookies([
        {
          name: "i-am-a-content-editor",
          value: "true",
          path: "/",
          domain: "localhost"
        }
      ]);
      await page.goto(fixtureURL);
    });

    test("it shows a varied experience", async ({ page }) => {
      await expect(page.locator("body")).toHaveAttribute(
        "data-design-mode",
        "true"
      );
    });

    test("it only saves the content of the page", async ({ page }) => {
      let saved = "";
      await page.route(fixtureURL, async (route) => {
        [saved] = route.request().postDataJSON() as [string];
        await route.abort();
      });
      await page.evaluate(() => {
        document.body.insertAdjacentHTML(
          "beforeend",
          `<script id="injected">"injected";</script>`
        );
      });

      await expect(async () => {
        await page.keyboard.press("Meta+s");
        expect(saved).toMatch(/^Content Management\n[^]+can interpret\.$/);
      }).toPass({ timeout: 5000 });
    });
  });
});
