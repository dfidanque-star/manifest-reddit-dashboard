"use client";

import { useState } from "react";
import { Post, Comment, ScrapeLog } from "@/lib/types";
import { DATE_FILTERS, DateFilter, getSubredditColor } from "@/lib/constants";

interface DashboardViewProps {
  posts: Post[];
  comments: Comment[];
  currentFilter: DateFilter;
  lastScrape: ScrapeLog | null;
}

type SortDir = "asc" | "desc";

function fmt(n: number): string {
  return (n || 0).toLocaleString();
}

export function DashboardView({
  posts,
  comments,
  currentFilter,
  lastScrape,
}: DashboardViewProps) {
  const [topPostSort, setTopPostSort] = useState<{
    col: string;
    dir: SortDir;
  }>({ col: "upvotes", dir: "desc" });

  const totalUpvotes = posts.reduce((s, p) => s + (p.upvotes || 0), 0);
  const avgUpvotes = posts.length
    ? Math.round(totalUpvotes / posts.length)
    : 0;

  const subMap: Record<string, { upvotes: number; posts: number }> = {};
  posts.forEach((p) => {
    if (!subMap[p.subreddit])
      subMap[p.subreddit] = { upvotes: 0, posts: 0 };
    subMap[p.subreddit].upvotes += p.upvotes || 0;
    subMap[p.subreddit].posts += 1;
  });
  const communities = Object.entries(subMap)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.upvotes - a.upvotes);

  const maxUpvotes = Math.max(...communities.map((c) => c.upvotes), 1);

  const sortedPosts = [...posts].sort((a, b) => {
    const col = topPostSort.col as keyof Post;
    let va: string | number;
    let vb: string | number;
    if (col === "upvotes" || col === "num_comments") {
      va = Number(a[col]) || 0;
      vb = Number(b[col]) || 0;
    } else {
      va = String(a[col] ?? "").toLowerCase();
      vb = String(b[col] ?? "").toLowerCase();
    }
    if (va < vb) return topPostSort.dir === "asc" ? -1 : 1;
    if (va > vb) return topPostSort.dir === "asc" ? 1 : -1;
    return 0;
  });

  function toggleSort(col: string) {
    setTopPostSort((prev) => ({
      col,
      dir: prev.col === col && prev.dir === "desc" ? "asc" : "desc",
    }));
  }

  function sortIndicator(col: string) {
    if (topPostSort.col !== col) return "";
    return topPostSort.dir === "asc" ? " \u2191" : " \u2193";
  }

  const topPost = sortedPosts[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold mb-1">Dashboard</h1>
        <p className="text-[13px] text-gray-500">
          <a
            href="https://reddit.com/u/ManifestLaw_"
            target="_blank"
            className="text-orange-500 hover:underline"
          >
            u/ManifestLaw_
          </a>
          {" \u00B7 "}
          {DATE_FILTERS[currentFilter]}
          {lastScrape?.completed_at && (
            <>
              {" \u00B7 "}
              <span className="text-gray-400">
                Synced {new Date(lastScrape.completed_at).toLocaleString()}
              </span>
            </>
          )}
        </p>
      </div>

      {/* Summary */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl px-5 py-4 text-[13px] leading-relaxed">
        Content includes{" "}
        <strong>{posts.length}</strong> posts and{" "}
        <strong>{comments.length}</strong> comments across{" "}
        <strong>{communities.length}</strong> communities with{" "}
        <strong>{fmt(totalUpvotes)}</strong> total upvotes.
        {topPost && (
          <>
            {" "}
            Top post:{" "}
            <em>&ldquo;{topPost.title}&rdquo;</em> &mdash;{" "}
            <strong>{topPost.upvotes}</strong> upvotes in{" "}
            <span className="text-orange-500">{topPost.subreddit}</span>.
          </>
        )}
      </div>

      {/* Key Metrics */}
      <div>
        <div className="font-bold text-[15px] mb-4">Key Metrics</div>
        <div className="flex gap-3.5 flex-wrap">
          <MetricCard label="Posts Delivered" value={posts.length} />
          <MetricCard label="Comments Delivered" value={comments.length} />
          <MetricCard label="Total Upvotes" value={fmt(totalUpvotes)} />
        </div>
      </div>

      {/* Community Reach */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="font-bold text-[15px] mb-4">Community Reach</div>
        {communities.length === 0 ? (
          <div className="py-10 text-center text-gray-400 text-[13px]">
            No data for this period
          </div>
        ) : (
          communities.slice(0, 10).map((c, i) => (
            <div key={c.name} className="flex items-center gap-3 mb-3">
              <div className="w-[18px] text-gray-500 text-[12px] font-semibold">
                {i + 1}
              </div>
              <div className="flex-1">
                <div
                  className="h-[34px] rounded-[7px] flex items-center pl-3 text-white text-[12px] font-bold whitespace-nowrap overflow-hidden"
                  style={{
                    width: `${Math.max(8, (c.upvotes / maxUpvotes) * 100)}%`,
                    backgroundColor: getSubredditColor(c.name),
                  }}
                >
                  {c.name}
                </div>
              </div>
              <div className="text-[12px] text-gray-500 whitespace-nowrap">
                {c.upvotes} upvotes &middot; {c.posts} posts
              </div>
            </div>
          ))
        )}
      </div>

      {/* Top Performing Content */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="font-bold text-[15px] mb-4">
          Top Performing Content
        </div>
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th
                onClick={() => toggleSort("title")}
                className="text-left px-2.5 py-2 text-gray-500 text-[11px] font-semibold uppercase tracking-wide border-b border-gray-200 cursor-pointer hover:text-orange-500"
              >
                Title{sortIndicator("title")}
              </th>
              <th
                onClick={() => toggleSort("subreddit")}
                className="text-right px-2.5 py-2 text-gray-500 text-[11px] font-semibold uppercase tracking-wide border-b border-gray-200 cursor-pointer hover:text-orange-500"
              >
                Subreddit{sortIndicator("subreddit")}
              </th>
              <th
                onClick={() => toggleSort("upvotes")}
                className="text-right px-2.5 py-2 text-gray-500 text-[11px] font-semibold uppercase tracking-wide border-b border-gray-200 cursor-pointer hover:text-orange-500"
              >
                Upvotes{sortIndicator("upvotes")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedPosts.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="py-10 text-center text-gray-400 text-[13px]"
                >
                  No posts for this period
                </td>
              </tr>
            ) : (
              sortedPosts.slice(0, 10).map((p) => (
                <tr key={p.id} className="hover:bg-orange-50">
                  <td className="px-2.5 py-3 border-b border-gray-200 max-w-[280px]">
                    <a
                      href={p.url || "#"}
                      target="_blank"
                      className="hover:text-orange-500"
                    >
                      {p.title}
                    </a>
                  </td>
                  <td
                    className="px-2.5 py-3 border-b border-gray-200 text-right text-[12px] font-medium"
                    style={{ color: getSubredditColor(p.subreddit) }}
                  >
                    {p.subreddit}
                  </td>
                  <td className="px-2.5 py-3 border-b border-gray-200 text-right font-semibold">
                    {p.upvotes}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Engagement Snapshot */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="font-bold text-[15px] mb-4">Engagement Snapshot</div>
        <div className="flex gap-10 flex-wrap">
          <div>
            <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-1.5">
              Avg Upvotes / Post
            </div>
            <div className="text-[26px] font-bold">{avgUpvotes}</div>
          </div>
          <div>
            <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-1.5">
              Communities Reached
            </div>
            <div className="text-[26px] font-bold">{communities.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 flex-1 min-w-[130px]">
      <div className="w-9 border-t-[3px] border-orange-500 mb-3.5" />
      <div className="text-[11px] text-gray-500 uppercase tracking-wide mb-1.5">
        {label}
      </div>
      <div className="text-[30px] font-bold">{value}</div>
    </div>
  );
}
