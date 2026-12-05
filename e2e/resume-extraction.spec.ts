import { test, expect } from "@playwright/test";

// Build a genuine, deterministic PDF with byte-accurate cross-reference offsets.
function resumePdf() {
  const stream = "BT /F1 12 Tf 50 750 Td (EXPERIENCE) Tj 0 -20 Td (Backend Engineer at Example Company) Tj 0 -20 Td (SKILLS: Python, TypeScript) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + Buffer.byteLength(stream) + " >>\nstream\n" + stream + "\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += (i + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xref = Buffer.byteLength(pdf);
  pdf += "xref\n0 6\n0000000000 65535 f \n";
  for (const offset of offsets.slice(1)) pdf += String(offset).padStart(10, "0") + " 00000 n \n";
  pdf += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
  return Buffer.from(pdf);
}

test.describe("resume extraction acceptance contract", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/onboarding"); });

  test("valid native PDF exposes actual extracted content", async ({ page }) => {
    await page.getByLabel("Resume file").setInputFiles({
      name: "resume.pdf", mimeType: "application/pdf", buffer: resumePdf(),
    });
    await expect(page.getByText("Text successfully extracted", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "View extracted text" }).click();
    await expect(page.getByText(/Backend Engineer at Example Company/)).toBeVisible();
    await expect(page.getByText(/SKILLS: Python, TypeScript/)).toBeVisible();
  });

  for (const [name, buffer] of [
    ["spoofed", Buffer.from("not a PDF")],
    ["truncated", Buffer.from("%PDF-1.4 test")],
    ["empty", Buffer.alloc(0)],
  ] as const) {
    test("rejects " + name + " PDF without enabling onboarding", async ({ page }) => {
      await page.getByLabel("Resume file").setInputFiles({
        name: "resume.pdf", mimeType: "application/pdf", buffer,
      });
      await expect(page.getByRole("alert").filter({ hasText: /PDF|resume/i })).toBeVisible();
      await expect(page.getByText("Do you require sponsorship?")).toHaveCount(0);
      await expect(page.getByRole("button", { name: /Start my search/ })).toBeDisabled();
    });
  }

  test("failed replacement cannot retain a successful extraction", async ({ page }) => {
    const input = page.getByLabel("Resume file");
    await input.setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resumePdf() });
    await expect(page.getByText("Text successfully extracted", { exact: true })).toBeVisible();
    await input.setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
    await expect(page.getByRole("alert").filter({ hasText: /PDF|resume/i })).toBeVisible();
    await expect(page.getByText("Text successfully extracted", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Start my search/ })).toBeDisabled();
  });
});
