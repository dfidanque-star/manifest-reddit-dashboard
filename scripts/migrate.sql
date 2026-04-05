CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subreddit TEXT NOT NULL,
  upvotes INTEGER NOT NULL DEFAULT 0,
  num_comments INTEGER NOT NULL DEFAULT 0,
  url TEXT,
  created_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  subreddit TEXT NOT NULL,
  upvotes INTEGER NOT NULL DEFAULT 0,
  num_replies INTEGER NOT NULL DEFAULT 0,
  url TEXT,
  created_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS scrape_log (
  id SERIAL PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'running',
  completed_at TIMESTAMPTZ,
  post_count INTEGER,
  comment_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scrape_log_id_desc ON scrape_log (id DESC);
