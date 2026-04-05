import { getDb } from "./db";
import { Post, Comment, ScrapeLog, ApifyPost, ApifyComment } from "./types";

export async function getPosts(): Promise<Post[]> {
  const sql = getDb();
  const rows = await sql`
    SELECT id, title, subreddit, upvotes, num_comments, url, created_at
    FROM posts
    ORDER BY created_at DESC
  `;
  return rows as unknown as Post[];
}

export async function getComments(): Promise<Comment[]> {
  const sql = getDb();
  const rows = await sql`
    SELECT id, body, subreddit, upvotes, num_replies, url, created_at
    FROM comments
    ORDER BY created_at DESC
  `;
  return rows as unknown as Comment[];
}

export async function getLatestScrape(): Promise<ScrapeLog | null> {
  const sql = getDb();
  const rows = await sql`
    SELECT id, status, completed_at, post_count, comment_count
    FROM scrape_log
    ORDER BY id DESC
    LIMIT 1
  `;
  return (rows[0] as unknown as ScrapeLog) ?? null;
}

export async function createScrapeLog(): Promise<number> {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO scrape_log (status) VALUES ('running') RETURNING id
  `;
  return (rows[0] as unknown as { id: number }).id;
}

export async function updateScrapeLog(
  id: number,
  data: Partial<ScrapeLog>,
): Promise<void> {
  const sql = getDb();

  if (data.status) {
    await sql`UPDATE scrape_log SET status = ${data.status} WHERE id = ${id}`;
  }
  if (data.post_count !== undefined) {
    await sql`UPDATE scrape_log SET post_count = ${data.post_count} WHERE id = ${id}`;
  }
  if (data.comment_count !== undefined) {
    await sql`UPDATE scrape_log SET comment_count = ${data.comment_count} WHERE id = ${id}`;
  }
}

export async function upsertPosts(items: ApifyPost[]): Promise<number> {
  if (items.length === 0) return 0;
  const sql = getDb();
  let count = 0;

  for (const item of items) {
    await sql`
      INSERT INTO posts (id, title, subreddit, upvotes, num_comments, url, created_at)
      VALUES (
        ${item.id},
        ${item.title},
        ${item.communityName},
        ${item.upVotes},
        ${item.numberOfComments},
        ${item.url},
        ${item.createdAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        subreddit = EXCLUDED.subreddit,
        upvotes = EXCLUDED.upvotes,
        num_comments = EXCLUDED.num_comments,
        url = EXCLUDED.url,
        created_at = EXCLUDED.created_at
    `;
    count++;
  }

  return count;
}

export async function upsertComments(items: ApifyComment[]): Promise<number> {
  if (items.length === 0) return 0;
  const sql = getDb();
  let count = 0;

  for (const item of items) {
    await sql`
      INSERT INTO comments (id, body, subreddit, upvotes, num_replies, url, created_at)
      VALUES (
        ${item.id},
        ${item.body},
        ${item.communityName},
        ${item.upVotes},
        ${item.numberOfreplies},
        ${item.url},
        ${item.createdAt}
      )
      ON CONFLICT (id) DO UPDATE SET
        body = EXCLUDED.body,
        subreddit = EXCLUDED.subreddit,
        upvotes = EXCLUDED.upvotes,
        num_replies = EXCLUDED.num_replies,
        url = EXCLUDED.url,
        created_at = EXCLUDED.created_at
    `;
    count++;
  }

  return count;
}
