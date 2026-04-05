import { ApifyClient } from "apify-client";

function getClient(): ApifyClient {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) {
    throw new Error("APIFY_API_TOKEN environment variable is not set");
  }
  return new ApifyClient({ token });
}

export async function fetchDatasetItems(datasetId: string): Promise<unknown[]> {
  const client = getClient();
  const dataset = client.dataset(datasetId);
  const { items } = await dataset.listItems();
  return items;
}

export async function startRedditScrape(
  type: "posts" | "comments",
  webhookUrl: string,
  scrapeId: number,
): Promise<string> {
  const client = getClient();

  const input =
    type === "posts"
      ? {
          type: "post",
          searchType: "user",
          searches: ["ManifestLaw_"],
          maxItems: 200,
          sort: "new",
        }
      : {
          type: "comment",
          searchType: "user",
          searches: ["ManifestLaw_"],
          maxItems: 200,
          sort: "new",
        };

  const run = await client.actor("trudax/reddit-scraper").start(input, {
    webhooks: [
      {
        eventTypes: ["ACTOR.RUN.SUCCEEDED"],
        requestUrl: `${webhookUrl}?scrapeId=${scrapeId}&type=${type}`,
      },
    ],
  });

  return run.id;
}
