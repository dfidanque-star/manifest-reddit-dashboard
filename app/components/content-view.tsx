"use client";

import { useState } from "react";
import { Post, Comment } from "@/lib/types";
import { DATE_FILTERS, DateFilter, getSubredditColor } from "@/lib/constants";

interface ContentViewProps {
  posts: Post[];
  comments: Comment[];
  currentFilter: DateFilter;
}

type SortDir = "asc" | "desc";

export function ContentView({
  posts,
  comments,
  currentFilter,
}: ContentViewProps) {
  const [activeTab, setActiveTab] = useState<"posts" | "comments">("posts");
  const [postSort, setPostSort] = useState<{ col: string; dir: SortDir }>({
    col: "created_at",
    dir: "desc",
  });
  const [commentSort, setCommentSort] = useState<{
    col: string;
    dir: SortDir;
  }>({ col: "created_at", dir: "desc" });

  function sortPosts(items: Post[], col: string, dir: SortDir): Post[] {
    return [...items].sort((a, b) => {
      let va: string | number;
      let vb: string | number;
      if (col === "upvotes" || col === "num_comments") {
        va = Number(a[col as keyof Post]) || 0;
        vb = Number(b[col as keyof Post]) || 0;
      } else {
        va = String(a[col as keyof Post] ?? "").toLowerCase();
        vb = String(b[col as keyof Post] ?? "").toLowerCase();
      }
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });
  }

  function sortComments(items: Comment[], col: string, dir: SortDir): Comment[] {
    return [...items].sort((a, b) => {
      let va: string | number;
      let vb: string | number;
      if (col === "upvotes" || col === "num_replies") {
        va = Number(a[col as keyof Comment]) || 0;
        vb = Number(b[col as keyof Comment]) || 0;
      } else {
        va = String(a[col as keyof Comment] ?? "").toLowerCase();
        vb = String(b[col as keyof Comment] ?? "").toLowerCase();
      }
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });
  }

  function togglePostSort(col: string) {
    setPostSort((prev) => ({
      col,
      dir: prev.col === col && prev.dir === "desc" ? "asc" : "desc",
    }));
  }

  function toggleCommentSort(col: string) {
    setCommentSort((prev) => ({
      col,
      dir: prev.col === col && prev.dir === "desc" ? "asc" : "desc",
    }));
  }

  function sortIndicator(
    sort: { col: string; dir: SortDir },
    col: string,
  ) {
    if (sort.col !== col) return "";
    return sort.dir === "asc" ? " \u2191" : " \u2193";
  }

  function formatDate(dateStr: string): string {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString();
  }

  const sortedPosts = sortPosts(posts, postSort.col, postSort.dir);
  const sortedComments = sortComments(
    comments,
    commentSort.col,
    commentSort.dir,
  );

  const thClass =
    "px-2.5 py-2 text-gray-500 text-[11px] font-semibold uppercase tracking-wide border-b border-gray-200 cursor-pointer hover:text-orange-500 whitespace-nowrap select-none";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold mb-1">Content &amp; Feedback</h1>
        <p className="text-[13px] text-gray-500">
          All posts and comments &middot; {DATE_FILTERS[currentFilter]}
        </p>
      </div>

      {/* Card with tabs */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b border-gray-200 px-5">
          <button
            onClick={() => setActiveTab("posts")}
            className={`py-3.5 mr-5 text-[13px] border-b-2 ${
              activeTab === "posts"
                ? "text-orange-500 font-semibold border-orange-500"
                : "text-gray-500 border-transparent"
            }`}
          >
            Posts ({posts.length})
          </button>
          <button
            onClick={() => setActiveTab("comments")}
            className={`py-3.5 mr-5 text-[13px] border-b-2 ${
              activeTab === "comments"
                ? "text-orange-500 font-semibold border-orange-500"
                : "text-gray-500 border-transparent"
            }`}
          >
            Comments ({comments.length})
          </button>
        </div>

        {/* Posts table */}
        {activeTab === "posts" && (
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th
                  onClick={() => togglePostSort("title")}
                  className={`${thClass} text-left`}
                >
                  Title{sortIndicator(postSort, "title")}
                </th>
                <th
                  onClick={() => togglePostSort("subreddit")}
                  className={`${thClass} text-center`}
                >
                  Subreddit{sortIndicator(postSort, "subreddit")}
                </th>
                <th
                  onClick={() => togglePostSort("upvotes")}
                  className={`${thClass} text-center`}
                >
                  Upvotes{sortIndicator(postSort, "upvotes")}
                </th>
                <th
                  onClick={() => togglePostSort("num_comments")}
                  className={`${thClass} text-center`}
                >
                  Comments{sortIndicator(postSort, "num_comments")}
                </th>
                <th
                  onClick={() => togglePostSort("created_at")}
                  className={`${thClass} text-center`}
                >
                  Date{sortIndicator(postSort, "created_at")}
                </th>
                <th className={`${thClass} text-center`}>Link</th>
              </tr>
            </thead>
            <tbody>
              {sortedPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-gray-400 text-[13px]"
                  >
                    No content for this period
                  </td>
                </tr>
              ) : (
                sortedPosts.map((p) => (
                  <tr key={p.id} className="hover:bg-orange-50">
                    <td className="px-2.5 py-3 border-b border-gray-200 max-w-[340px]">
                      {p.title}
                    </td>
                    <td
                      className="px-2.5 py-3 border-b border-gray-200 text-center font-medium"
                      style={{ color: getSubredditColor(p.subreddit) }}
                    >
                      {p.subreddit}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center">
                      {p.upvotes}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center text-gray-500">
                      {p.num_comments ?? "\u2014"}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center text-gray-500">
                      {formatDate(p.created_at)}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center">
                      <a
                        href={p.url || "#"}
                        target="_blank"
                        className="text-gray-500 text-[12px] border border-gray-200 rounded-md px-2 py-0.5 hover:text-orange-500 hover:border-orange-500"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* Comments table */}
        {activeTab === "comments" && (
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th
                  onClick={() => toggleCommentSort("body")}
                  className={`${thClass} text-left`}
                >
                  Comment{sortIndicator(commentSort, "body")}
                </th>
                <th
                  onClick={() => toggleCommentSort("subreddit")}
                  className={`${thClass} text-center`}
                >
                  Subreddit{sortIndicator(commentSort, "subreddit")}
                </th>
                <th
                  onClick={() => toggleCommentSort("upvotes")}
                  className={`${thClass} text-center`}
                >
                  Upvotes{sortIndicator(commentSort, "upvotes")}
                </th>
                <th
                  onClick={() => toggleCommentSort("created_at")}
                  className={`${thClass} text-center`}
                >
                  Date{sortIndicator(commentSort, "created_at")}
                </th>
                <th className={`${thClass} text-center`}>Link</th>
              </tr>
            </thead>
            <tbody>
              {sortedComments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-gray-400 text-[13px]"
                  >
                    No content for this period
                  </td>
                </tr>
              ) : (
                sortedComments.map((c) => (
                  <tr key={c.id} className="hover:bg-orange-50">
                    <td className="px-2.5 py-3 border-b border-gray-200 max-w-[340px]">
                      {c.body}
                    </td>
                    <td
                      className="px-2.5 py-3 border-b border-gray-200 text-center font-medium"
                      style={{ color: getSubredditColor(c.subreddit) }}
                    >
                      {c.subreddit}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center">
                      {c.upvotes}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center text-gray-500">
                      {formatDate(c.created_at)}
                    </td>
                    <td className="px-2.5 py-3 border-b border-gray-200 text-center">
                      <a
                        href={c.url || "#"}
                        target="_blank"
                        className="text-gray-500 text-[12px] border border-gray-200 rounded-md px-2 py-0.5 hover:text-orange-500 hover:border-orange-500"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
