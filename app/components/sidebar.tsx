"use client";

import { DATE_FILTERS, DateFilter } from "@/lib/constants";
import { ScrapeLog } from "@/lib/types";

interface SidebarProps {
  currentPage: "dashboard" | "content";
  onPageChange: (page: "dashboard" | "content") => void;
  currentFilter: DateFilter;
  onFilterChange: (filter: DateFilter) => void;
  scrapeStatus: "idle" | "scraping";
  onRefresh: () => void;
  lastScrape: ScrapeLog | null;
}

export function Sidebar({
  currentPage,
  onPageChange,
  currentFilter,
  onFilterChange,
  scrapeStatus,
  onRefresh,
  lastScrape,
}: SidebarProps) {
  return (
    <div className="fixed top-0 left-0 h-screen w-[220px] bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="px-4 pt-5 pb-3.5 border-b border-gray-200">
        <div className="font-extrabold text-[15px]">Manifest Law</div>
        <div className="text-[11px] text-gray-500 mt-0.5">
          Analytics Dashboard
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-2.5 flex-1">
        <button
          onClick={() => onPageChange("dashboard")}
          className={`w-full text-left px-3 py-2 rounded-lg text-[13px] mb-0.5 ${
            currentPage === "dashboard"
              ? "bg-orange-50 text-orange-500 font-semibold"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => onPageChange("content")}
          className={`w-full text-left px-3 py-2 rounded-lg text-[13px] mb-0.5 ${
            currentPage === "content"
              ? "bg-orange-50 text-orange-500 font-semibold"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          Content &amp; Feedback
        </button>
      </nav>

      {/* Date Filters */}
      <div className="px-2.5 py-3 border-b border-gray-200">
        <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-2 pl-1">
          Date Range
        </div>
        {(Object.entries(DATE_FILTERS) as [DateFilter, string][]).map(
          ([key, label]) => (
            <button
              key={key}
              onClick={() => onFilterChange(key)}
              className={`w-full text-left px-3 py-2 rounded-lg text-[12px] mb-0.5 block ${
                currentFilter === key
                  ? "bg-orange-50 text-orange-500 font-semibold"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {label}
            </button>
          ),
        )}
      </div>

      {/* Refresh */}
      <div className="p-3 border-t border-gray-200">
        <button
          onClick={onRefresh}
          disabled={scrapeStatus === "scraping"}
          className="w-full py-2 rounded-lg border border-gray-200 bg-white text-gray-500 text-[12px] hover:border-orange-500 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {scrapeStatus === "scraping" ? "Scraping..." : "Refresh Now"}
        </button>
        {lastScrape?.completed_at && (
          <div className="text-center mt-2 text-[11px] text-gray-400">
            Synced {new Date(lastScrape.completed_at).toLocaleString()}
          </div>
        )}
        {scrapeStatus === "scraping" && (
          <div className="text-center mt-2 text-[11px] text-orange-500 font-semibold">
            Scrape in progress...
          </div>
        )}
      </div>
    </div>
  );
}
