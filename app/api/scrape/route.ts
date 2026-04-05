import { NextRequest, NextResponse } from "next/server";
import { createScrapeLog } from "@/lib/queries";
import { startRedditScrape } from "@/lib/apify";
import { headers } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const scrapeId = await createScrapeLog();

    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = host.startsWith("localhost") ? "http" : "https";
    const webhookUrl = `${protocol}://${host}/api/webhook`;

    const [postRunId, commentRunId] = await Promise.all([
      startRedditScrape("posts", webhookUrl, scrapeId),
      startRedditScrape("comments", webhookUrl, scrapeId),
    ]);

    return NextResponse.json({
      ok: true,
      scrapeId,
      postRunId,
      commentRunId,
    });
  } catch (error) {
    console.error("Failed to start scrape:", error);
    return NextResponse.json(
      { error: "Failed to start scrape" },
      { status: 500 },
    );
  }
}
