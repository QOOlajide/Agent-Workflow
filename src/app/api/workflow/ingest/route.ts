import { NextResponse } from "next/server";
import type { JobIngestionInput, JobIngestionOutput } from "@/types/workflow";

/**
 * Job ingestion for the pipeline.
 *
 * Firecrawl was removed. Sources are job-board polling (GitHub internships,
 * Active Jobs) and paste, which already send `text` from the client.
 * A bare URL with no text is rejected so we do not scrape the open web.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as JobIngestionInput;

    const rawText = body.text?.trim() ?? "";
    if (!rawText) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Provide job text from a listing or paste. URL-only scraping is not supported.",
        },
        { status: 400 }
      );
    }

    const source = body.url ? "job-board" : "manual";

    const output: JobIngestionOutput = {
      url: body.url,
      rawText,
      source,
      company: body.company,
      title: body.title,
      location: body.location,
    };

    return NextResponse.json({ success: true, data: output });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ingestion failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
