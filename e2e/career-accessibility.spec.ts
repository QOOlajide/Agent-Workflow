import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Same tag set the Playwright docs use for WCAG 2.0 / 2.1 Level A and AA.
const WCAG_AA_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test("landing page has no automatically detectable WCAG A/AA violations", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(WCAG_AA_TAGS)
    .analyze();

  expect(results.violations).toEqual([]);
});

test("onboarding form has no automatically detectable WCAG A/AA violations", async ({
  page,
}) => {
  await page.goto("/onboarding");
  await page
    .getByRole("button", { name: "Preview with a sample resume" })
    .click();
  // Scan only after the questions have rendered, so axe sees the full form.
  await expect(page.getByText("Do you require sponsorship?")).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(WCAG_AA_TAGS)
    .analyze();

  expect(results.violations).toEqual([]);
});
