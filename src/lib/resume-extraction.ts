// Browser-only extraction; never send the original PDF to a server.
export async function extractResume(file: File) {
  if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a non-empty PDF up to 10 MB.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes("%PDF-")) {
    throw new Error("This file is not a valid PDF.");
  }
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false });
  let worker: Awaited<ReturnType<typeof import("tesseract.js").createWorker>> | undefined;
  const pages: { text: string; method: "native" | "ocr"; items?: { text: string; x: number; y: number; width: number; height: number }[] }[] = [];
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 10) throw new Error("Choose a resume with at most 10 pages.");
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      try {
        const content = await page.getTextContent();
        const text = content.items.map(item => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join("").trim();
        if (text.replace(/\s/g, "").length >= 20) {
          pages.push({ text, method: "native", items: content.items.flatMap(item => "str" in item ? [{ text: item.str, x: item.transform[4], y: item.transform[5], width: item.width, height: item.height }] : []) });
          continue;
        }
        const viewport = page.getViewport({ scale: Math.min(2, 2000 / Math.max(page.view[2] - page.view[0], page.view[3] - page.view[1])) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        try {
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Could not render scanned page.");
          await page.render({ canvasContext: context, viewport }).promise;
          if (!worker) {
            const { createWorker } = await import("tesseract.js");
            worker = await createWorker("eng");
          }
          const result = await worker.recognize(canvas);
          pages.push({ text: result.data.text.trim(), method: "ocr" });
        } finally {
          canvas.width = canvas.height = 0;
        }
      } finally {
        page.cleanup();
      }
    }
    const text = pages.map(p => p.text).join("\n\n").trim();
    if (!text) throw new Error("No readable text was found in this PDF.");
    return { text, pages };
  } finally {
    try { await worker?.terminate(); } finally { await task.destroy(); }
  }
}
