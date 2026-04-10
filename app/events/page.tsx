import type { Metadata } from "next";

import { AppShell } from "@/components/dashboard/app-shell";
import { EventsBoard } from "@/components/events/events-board";
import { requireUser } from "@/lib/auth";
import { getEventFeed, getViewerShellUser } from "@/lib/server-data";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Create events, RSVP, and keep up with the alumni calendar.",
};

export default async function EventsPage() {
  const { supabase, user } = await requireUser();
  const [shellUser, events] = await Promise.all([
    getViewerShellUser(supabase, user),
    getEventFeed(supabase, user.id),
  ]);

  return (
    <AppShell
      title="Events"
      description="Create events, RSVP, and keep the alumni calendar updated in one shared feed."
      user={shellUser}
    >
      <EventsBoard currentUserId={user.id} initialEvents={events} />
    </AppShell>
  );
}
