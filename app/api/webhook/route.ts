import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { upsertPosts, upsertComments, updateScrapeLog } from "@/lib/queries";
import { fetchDatasetItems } from "@/lib/apify";
import { getDb } from "@/lib/db";
import { ApifyPost, ApifyComment } from "@/lib/types";

export async function POST(request: NextRequest) {
  const scrapeId = request.nextUrl.searchParams.get("scrapeId");
  const type = request.nextUrl.searchParams.get("type");

  if (!scrapeId || !type) {
    return NextResponse.json(
      { error: "Missing scrapeId or type" },
      { status: 400 },
    );
  }

  try {
    const body = await request.json();

    // Validate webhook payload structure
    if (body?.eventType !== "ACTOR.RUN.SUCCEEDED" || !body?.resource?.id) {
      console.error("Invalid webhook payload:", body);
      return NextResponse.json(
        { error: "Invalid webhook payload" },
        { status: 400 },
      );
    }

    // Validate WEBHOOK_SECRET if configured
    const secret = process.env.WEBHOOK_SECRET;
    if (secret) {
      const authHeader = request.headers.get("authorization");
      if (authHeader !== `Bearer ${secret}`) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 },
        );
      }
    }

    const datasetId = body.resource.defaultDatasetId;
    if (!datasetId) {
      console.error("No datasetId in webhook payload:", body);
      return NextResponse.json(
        { error: "No datasetId in payload" },
        { status: 400 },
      );
    }

    const items = await fetchDatasetItems(datasetId);

    let count = 0;
    if (type === "posts") {
      count = await upsertPosts(items as unknown as ApifyPost[]);
      await updateScrapeLog(Number(scrapeId), { post_count: count });
    } else if (type === "comments") {
      count = await upsertComments(items as unknown as ApifyComment[]);
      await updateScrapeLog(Number(scrapeId), { comment_count: count });
    }

    // Atomically mark as completed only if both counts are present
    const sql = getDb();
    await sql`
      UPDATE scrape_log
      SET status = 'completed', completed_at = NOW()
      WHERE id = ${Number(scrapeId)}
        AND post_count IS NOT NULL
        AND comment_count IS NOT NULL
        AND status = 'running'
    `;

    revalidateTag("dashboard-data", "default");

    return NextResponse.json({ ok: true, type, count });
  } catch (error) {
    console.error("Webhook processing failed:", error);

    // Mark scrape as failed so the UI doesn't stay stuck on "Scraping..."
    try {
      await updateScrapeLog(Number(scrapeId), { status: "failed" });
      revalidateTag("dashboard-data", "default");
    } catch {
      // Best effort — don't mask the original error
    }

    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
