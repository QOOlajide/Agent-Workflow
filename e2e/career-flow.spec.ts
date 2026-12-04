import { test, expect, type Page } from "@playwright/test";

const START = /Start my search/;

async function chooseSampleResume(page: Page) {
  await page
    .getByRole("button", { name: "Preview with a sample resume" })
    .click();
}

// Answers the three required questions. Remote needs no location.
async function answerRequiredQuestions(page: Page) {
  await page.getByRole("button", { name: "Remote", exact: true }).click();
  await page.getByRole("button", { name: "New grad", exact: true }).click();
  await page.getByLabel("Yes", { exact: true }).check();
}

test.describe("landing page", () => {
  test("Get started opens onboarding", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "full-time job"
    );

    await page.getByRole("link", { name: "Get started" }).first().click();

    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Let's find your next opportunity."
    );
  });
});

test.describe("onboarding", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/onboarding");
  });

  test("starts at upload with no questions and a disabled start button", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", { name: "Upload resume" })
    ).toBeVisible();
    await expect(page.getByText("Do you require sponsorship?")).toHaveCount(0);
    await expect(page.getByRole("button", { name: START })).toBeDisabled();
  });

  test("sample resume reveals questions and pre-selects three roles", async ({
    page,
  }) => {
    await chooseSampleResume(page);

    await expect(page.getByText("Do you require sponsorship?")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Software Engineer", exact: true })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "Data Engineer", exact: true })
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("start stays disabled until sponsorship is answered", async ({
    page,
  }) => {
    await chooseSampleResume(page);
    await page.getByRole("button", { name: "Remote", exact: true }).click();
    await page.getByRole("button", { name: "New grad", exact: true }).click();

    await expect(page.getByRole("button", { name: START })).toBeDisabled();

    await page.getByLabel("No", { exact: true }).check();
    await expect(page.getByRole("button", { name: START })).toBeEnabled();
  });

  test("non-remote work needs a location before start is enabled", async ({
    page,
  }) => {
    await chooseSampleResume(page);
    await answerRequiredQuestions(page);
    await expect(page.getByRole("button", { name: START })).toBeEnabled();

    await page.getByRole("button", { name: "Hybrid", exact: true }).click();
    await expect(page.getByRole("button", { name: START })).toBeDisabled();

    await page.getByPlaceholder("e.g. New York City").fill("Toronto");
    await expect(page.getByRole("button", { name: START })).toBeEnabled();
  });

  test("custom role is trimmed, selected, and not duplicated", async ({
    page,
  }) => {
    await chooseSampleResume(page);
    await page.getByRole("button", { name: "+ Add another role" }).click();

    await page.getByLabel("New role").fill("  Platform Engineer  ");
    await page.keyboard.press("Enter");

    await expect(
      page.getByRole("button", { name: "Platform Engineer", exact: true })
    ).toHaveAttribute("aria-pressed", "true");

    // Adding a role that already exists must not create a second pill.
    await page.getByRole("button", { name: "+ Add another role" }).click();
    await page.getByLabel("New role").fill("Software Engineer");
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Software Engineer", exact: true })
    ).toHaveCount(1);
  });

  test("a non-PDF/DOCX file shows an alert and no questions", async ({
    page,
  }) => {
    await page.getByLabel("Resume file").setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not a resume"),
    });

    // Next.js adds its own empty role="alert" element, so filter by text.
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Choose a non-empty PDF or DOCX file up to 10 MB." })
    ).toBeVisible();
    await expect(page.getByText("Do you require sponsorship?")).toHaveCount(0);
  });

  test("a real PDF is selected but no roles are invented", async ({
    page,
  }) => {
    await page.getByLabel("Resume file").setInputFiles({
      name: "resume.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 test"),
    });

    await expect(page.getByText("File selected locally")).toBeVisible();
    await expect(page.getByText("Choose your target roles.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Software Engineer", exact: true })
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("valid submit saves preferences and opens the workflow", async ({
    page,
  }) => {
    await chooseSampleResume(page);
    await answerRequiredQuestions(page);

    await page.getByRole("button", { name: START }).click();
    await expect(page).toHaveURL(/\/workflow$/);

    const saved = await page.evaluate(() =>
      JSON.parse(
        sessionStorage.getItem("career-agent-demo-preferences") ?? "null"
      )
    );
    expect(saved).toMatchObject({
      work: ["Remote"],
      sponsor: "Yes",
      levels: ["New grad"],
    });
    expect(saved.roles).toHaveLength(3);
  });
});

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("onboarding does not scroll sideways on a phone-sized screen", async ({
    page,
  }) => {
    await page.goto("/onboarding");
    await chooseSampleResume(page);
    await expect(page.getByText("Do you require sponsorship?")).toBeVisible();

    const overflowPx = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    );
    expect(overflowPx).toBeLessThanOrEqual(0);
  });
});
