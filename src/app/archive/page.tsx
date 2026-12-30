import type { Metadata } from "next";

import { ArchivePage } from "@/components/archive-page";

// Unlisted: nothing links here, it isn't in the sitemap, and search engines
// are asked to leave it out. robots.txt says nothing of it, as that file is
// public and would give the address away.
export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "Archive · irmahs.dev",
};

const Page = () => <ArchivePage />;

export default Page;
