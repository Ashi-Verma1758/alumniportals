import type { Metadata } from "next";

import { AppShell } from "@/components/dashboard/app-shell";
import { SearchDirectory } from "@/components/profiles/search-directory";
import { requireUser } from "@/lib/auth";
import { getViewerShellUser } from "@/lib/server-data";

export const metadata: Metadata = {
  title: "Find Alumni",
  description:
    "Search alumni by skill, company, and class year to find mentors, peers, and collaborators.",
};

export default async function SearchPage() {
  const { supabase, user } = await requireUser();
  const shellUser = await getViewerShellUser(supabase, user);

  return (
    <AppShell
      title="Find Alumni"
      description="Search by skill, company, and class year to find mentors, classmates, speakers, and collaborators."
      user={shellUser}
    >
      <SearchDirectory currentUserId={user.id} />
    </AppShell>
  );
}
