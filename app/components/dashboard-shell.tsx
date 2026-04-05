"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Post, Comment, ScrapeLog } from "@/lib/types";
import { DateFilter, getFilterCutoff } from "@/lib/constants";
import { Sidebar } from "./sidebar";
import { DashboardView } from "./dashboard-view";
import { ContentView } from "./content-view";

interface DashboardShellProps {
  posts: Post[];
  comments: Comment[];
  lastScrape: ScrapeLog | null;
}

export function DashboardShell({
  posts,
  comments,
  lastScrape,
}: DashboardShellProps) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState<"dashboard" | "content">(
    "dashboard",
  );
  const [currentFilter, setCurrentFilter] = useState<DateFilter>("all-time");
  const [scrapeStatus, setScrapeStatus] = useState<"idle" | "scraping">(
    lastScrape?.status === "running" ? "scraping" : "idle",
  );

  // When server data updates and scrape is no longer running, reset button
  useEffect(() => {
    if (lastScrape?.status !== "running") {
      setScrapeStatus("idle");
    }
  }, [lastScrape?.status]);

  // While scraping, periodically refresh server data to detect completion
  useEffect(() => {
    if (scrapeStatus !== "scraping") return;
    const interval = setInterval(() => {
      router.refresh();
    }, 15000); // check every 15 seconds
    return () => clearInterval(interval);
  }, [scrapeStatus, router]);

  const filteredPosts = useMemo(() => {
    if (currentFilter === "all-time") return posts;
    const cutoff = getFilterCutoff(currentFilter);
    return posts.filter(
      (p) => p.created_at && new Date(p.created_at) >= cutoff,
    );
  }, [posts, currentFilter]);

  const filteredComments = useMemo(() => {
    if (currentFilter === "all-time") return comments;
    const cutoff = getFilterCutoff(currentFilter);
    return comments.filter(
      (c) => c.created_at && new Date(c.created_at) >= cutoff,
    );
  }, [comments, currentFilter]);

  const handleRefresh = useCallback(async () => {
    setScrapeStatus("scraping");
    try {
      const res = await fetch("/api/scrape", { method: "POST" });
      if (!res.ok) {
        console.error("Scrape failed:", await res.text());
        setScrapeStatus("idle");
      }
    } catch (err) {
      console.error("Scrape request failed:", err);
      setScrapeStatus("idle");
    }
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        currentFilter={currentFilter}
        onFilterChange={setCurrentFilter}
        scrapeStatus={scrapeStatus}
        onRefresh={handleRefresh}
        lastScrape={lastScrape}
      />
      <main className="flex-1 ml-[220px] p-8">
        {currentPage === "dashboard" ? (
          <DashboardView
            posts={filteredPosts}
            comments={filteredComments}
            currentFilter={currentFilter}
            lastScrape={lastScrape}
          />
        ) : (
          <ContentView
            posts={filteredPosts}
            comments={filteredComments}
            currentFilter={currentFilter}
          />
        )}
      </main>
    </div>
  );
}
