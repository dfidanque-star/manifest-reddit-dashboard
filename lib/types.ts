export interface Post {
  id: number;
  title: string;
  subreddit: string;
  upvotes: number;
  num_comments: number;
  url: string;
  created_at: string;
}

export interface Comment {
  id: number;
  body: string;
  subreddit: string;
  upvotes: number;
  num_replies: number;
  url: string;
  created_at: string;
}

export interface ScrapeLog {
  id: number;
  status: "running" | "completed" | "failed";
  completed_at: string | null;
  post_count: number | null;
  comment_count: number | null;
}

export interface ApifyPost {
  id: string;
  title: string;
  communityName: string;
  upVotes: number;
  numberOfComments: number;
  url: string;
  createdAt: string;
}

export interface ApifyComment {
  id: string;
  body: string;
  communityName: string;
  upVotes: number;
  numberOfreplies: number;
  url: string;
  createdAt: string;
}
