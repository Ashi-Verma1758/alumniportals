import type { Metadata } from "next";

import { AppShell } from "@/components/dashboard/app-shell";
import { MessagesClient } from "@/components/messages/messages-client";
import { requireUser } from "@/lib/auth";
import { getViewerShellUser } from "@/lib/server-data";

export const metadata: Metadata = {
  title: "Messaging",
  description:
    "Private one-to-one messaging with alumni. Real-time delivery and read receipts.",
};

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; peer?: string }>;
}) {
  const { supabase, user } = await requireUser();
  const params = await searchParams;
  const shellUser = await getViewerShellUser(supabase, user);

  return (
    <AppShell
      title="Messages"
      description="Direct messaging with other alumni."
      user={shellUser}
    >
      <MessagesClient initialPeerId={params.peer} initialPeerName={params.name} userId={user.id} />
    </AppShell>
  );
}
