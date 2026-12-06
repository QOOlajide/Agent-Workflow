# Resume extraction — engineering decisions

## Scope and architecture

Browser-side PDF.js extraction first; page-level Tesseract.js OCR only when native text is insufficient. The original PDF is not uploaded by this extraction flow. Semantic parsing, role recommendations and immutable master-resume persistence are separate future stages. Docling is deferred for a later layout-quality benchmark rather than introducing a Python service now.

## 1. Secure PDF parsing

```ts
const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false });
```

`data` contains the uploaded PDF bytes. Disabling `isEvalSupported` prevents PDF.js from using its dynamic JavaScript code-generation optimization, particularly for font rendering. This is defense in depth for untrusted uploads; it was also a mitigation for [CVE-2024-4367](https://github.com/advisories/GHSA-wgrm-67xf-hhpq). Our selected PDF.js version is newer than affected versions. This setting is not a complete sandbox or a guarantee against malicious PDFs.

**Trade-off:** potentially slower rendering in exchange for reduced attack surface. The performance difference has not been benchmarked. Alternatives: retain the default optimization, parse on a server (additional privacy, infrastructure and latency costs), or use Docling for richer document structure.

## 2. Native text extraction

```ts
const content = await page.getTextContent();
```

Extract embedded text and positional metadata rather than recognizing pixels. Native extraction is generally cheaper and more accurate for machine-generated resumes. Process pages sequentially to bound simultaneous resource use. Alternatives: parallel extraction for throughput, bounded concurrency as a compromise, or OCR every page (unnecessary computation and recognition errors). PDF.js does not automatically reconstruct semantic resume sections or reliable multi-column reading order. Coordinates are returned by the extractor but currently not retained in the component state.

## 3. Select the extraction path

```ts
if (text.replace(/\s/g, "").length >= 20) {
```

Remove whitespace for the threshold check, then accept the native path when at least 20 non-whitespace characters exist. Otherwise render the page and use OCR. This avoids OCR for most text PDFs.

**Trade-off:** a cheap deterministic heuristic versus imperfect detection of mixed scanned/native pages, garbled text or short legitimate pages. Alternatives: always OCR, inspect character quality and text coverage, or compare native and OCR outputs. The threshold is a provisional engineering choice, not a measured quality guarantee.

## 4. OCR and resource lifecycle

```ts
const result = await worker.recognize(canvas);
```

Tesseract.js recognizes image pixels, not PDF files directly. The browser creates a temporary canvas (`document.createElement("canvas")`), sets dimensions from the scaled PDF viewport, obtains its 2D drawing context (`canvas.getContext("2d")`), and PDF.js renders the page into it (`await page.render({ canvasContext: context, viewport }).promise`). The canvas is not appended to the visible DOM. Think of the canvas as the paper and its context as the drawing toolkit. OCR converts its pixels into text.

The OCR worker is initialized lazily and reused across scanned pages within one extraction. Rendering scale is bounded to limit pixel memory. In `finally`, `canvas.width = canvas.height = 0` releases pixel storage; page cleanup, worker termination and PDF task destruction handle the other resources.

**Trade-off:** lazy initialization avoids unnecessary OCR startup for native PDFs but adds latency on the first scanned page. Alternatives: eagerly initialize the worker, use a shared worker pool, or use a server OCR service. Current OCR is English-only and has not been covered by the five acceptance tests.

## 5. Race-condition protection

```ts
if (id !== uploadId.current) return;
```

In `src/components/career/onboarding-form.tsx`, the file input uses `onChange={handleUpload}`. Every file selection invokes the async handler. `const uploadId = useRef(0)` creates a persistent mutable reference shared across invocations of the mounted component. `const id = ++uploadId.current` increments the shared counter and captures its value in a local constant belonging to that invocation.

Example:

| Event | A local ID | B local ID | Shared current ID |
| --- | --- | --- | --- |
| Upload A; await extraction | 1 | — | 1 |
| Upload B while A waits | 1 | 2 | 2 |
| B finishes | 1 | 2 | 2 |
| A finishes | 1 | 2 | 2 |

`await` suspends only the current async invocation, not the entire application. B can finish before A. B passes the guard (`2 !== 2` is false); A fails (`1 !== 2` is true) and returns without overwriting B. The guard must follow the asynchronous extraction, since a check before it cannot detect a later upload. Selecting the sample resume also invalidates pending uploads by incrementing the reference.

The catch and finally blocks independently check `id === uploadId.current` before changing error and loading state. Otherwise an old failure could display an irrelevant error or an old completion could clear a newer loading indicator. A return inside try still executes finally.

**Why useRef rather than useState?** The counter is not rendered UI state. Ref mutations are synchronous, do not trigger renders, and provide the latest value to suspended invocations. State values are render snapshots and may be stale in async closures.

**Trade-off:** latest-selection-wins is simple and prevents stale UI writes, but does not cancel old extraction work. Alternatives: disable replacement while processing (worse UX), or implement explicit cancellation with PDF.js task destruction and OCR worker cleanup. AbortController alone does not automatically cancel these libraries.

## Verification and limitations

- User reported all five Playwright resume-extraction acceptance tests passing: native extraction, three invalid-file cases, and clearing a prior successful selection after a failed replacement.
- Those tests do not establish OCR accuracy or concurrent-upload race coverage. Add deterministic out-of-order completion tests, scanned/mixed-page fixtures and layout tests.
- Dependency lockfile update, full regression suite and production build were outstanding at merge. Older onboarding tests need updating for the new PDF-only contract.
- Existing limits: 10 MB, 10 pages, English OCR; no robust reading-order reconstruction or cancellation.
- Semantic parsing, private persistent storage, frontend motion and page transitions remain future work. Never include resume text or filenames in telemetry.

## Relevant source files

- `src/lib/resume-extraction.ts`
- `src/components/career/onboarding-form.tsx`
- `e2e/resume-extraction.spec.ts`
