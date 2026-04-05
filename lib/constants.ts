export type DateFilter =
  | "all-time"
  | "last-7-days"
  | "last-30-days"
  | "last-90-days";

export const DATE_FILTERS: Record<DateFilter, string> = {
  "all-time": "All Time",
  "last-7-days": "Last 7 Days",
  "last-30-days": "Last 30 Days",
  "last-90-days": "Last 90 Days",
};

export function getFilterCutoff(filter: DateFilter): Date {
  const now = new Date();
  switch (filter) {
    case "last-7-days":
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case "last-30-days":
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case "last-90-days":
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case "all-time":
    default:
      return new Date(0);
  }
}

const SUBREDDIT_COLORS: Record<string, string> = {
  legaladvice: "#FF4500",
  law: "#0079D3",
  lawyers: "#FF8717",
  LawFirm: "#94E044",
  lawschool: "#46D160",
  Ask_Lawyers: "#FFB000",
  LegalAdviceUK: "#CC3700",
  bestoflegaladvice: "#7193FF",
};

const FALLBACK_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
];

export function getSubredditColor(name: string): string {
  if (SUBREDDIT_COLORS[name]) return SUBREDDIT_COLORS[name];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}
