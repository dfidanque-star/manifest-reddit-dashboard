import { unstable_cache } from "next/cache";
import { getPosts, getComments, getLatestScrape } from "@/lib/queries";
import { DashboardShell } from "./components/dashboard-shell";

export const dynamic = "force-dynamic";

const getDashboardData = unstable_cache(
  async () => {
    const [posts, comments, lastScrape] = await Promise.all([
      getPosts(),
      getComments(),
      getLatestScrape(),
    ]);
    return { posts, comments, lastScrape };
  },
  ["dashboard-data"],
  { tags: ["dashboard-data"] },
);

export default async function Page() {
  const { posts, comments, lastScrape } = await getDashboardData();

  return (
    <DashboardShell
      posts={posts}
      comments={comments}
      lastScrape={lastScrape}
    />
  );
}
