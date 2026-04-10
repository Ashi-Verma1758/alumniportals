"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock3,
  PencilLine,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { formatRelativeOrDate } from "@/lib/utils";
import { eventFormSchema } from "@/lib/validations";
import type { EventFeedItem } from "@/types";

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  const pad = (segment: number) => String(segment).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EventsBoard({
  currentUserId,
  initialEvents,
}: {
  currentUserId: string;
  initialEvents: EventFeedItem[];
}) {
  const queryClient = useQueryClient();
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [currentTimestamp] = useState(() => Date.now());
  const form = useForm<z.infer<typeof eventFormSchema>>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      date: "",
    },
  });

  const eventsQuery = useQuery({
    queryKey: queryKeys.eventsFeed,
    queryFn: () => apiFetch<{ events: EventFeedItem[] }>("/api/events"),
    initialData: { events: initialEvents },
  });

  const createMutation = useMutation({
    mutationFn: (values: z.infer<typeof eventFormSchema>) =>
      apiFetch<{ event: EventFeedItem }>("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title: values.title,
          description: values.description,
          date: new Date(values.date).toISOString(),
        }),
      }),
    onSuccess: () => {
      form.reset({ title: "", description: "", date: "" });
      void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
      toast.success("Event posted.");
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: z.infer<typeof eventFormSchema>;
    }) =>
      apiFetch<{ event: EventFeedItem }>(`/api/events/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: values.title,
          description: values.description,
          date: new Date(values.date).toISOString(),
        }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
      form.reset({ title: "", description: "", date: "" });
      setEditingEventId(null);
      toast.success("Event updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ success: true }>(`/api/events/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
      toast.success("Event deleted.");
    },
    onError: (error) => toast.error(error.message),
  });

  const rsvpMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ attending: boolean }>(`/api/events/${id}/rsvp`, {
        method: "POST",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
    },
    onError: (error) => toast.error(error.message),
  });

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    const channel = supabase
      .channel("events-feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "events" },
        () => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "event_rsvps" },
        () => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.eventsFeed });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  function startEditing(event: EventFeedItem) {
    setEditingEventId(event.id);
    form.reset({
      title: event.title,
      description: event.description,
      date: toDateTimeLocal(event.date),
    });
    form.setFocus("title");
  }

  function clearEditor() {
    setEditingEventId(null);
    form.reset({ title: "", description: "", date: "" });
  }

  const events = useMemo(() => eventsQuery.data?.events ?? [], [eventsQuery.data?.events]);
  const upcomingEvents = useMemo(
    () =>
      events.filter((event) => new Date(event.date).getTime() >= currentTimestamp)
        .length,
    [currentTimestamp, events],
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[0.4fr_0.6fr]">
      <Card className="h-fit overflow-hidden p-0 ghost-border rounded-none bg-card xl:sticky xl:top-28">
        <CardContent className="relative space-y-6 p-6 sm:p-7">
          <div className="absolute inset-x-0 top-0 h-1 bg-border" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <Badge variant="secondary" className="rounded-none font-mono tracking-widest border border-border">
                {editingEventId ? "EDIT EVENT" : "BOARD"}
              </Badge>
              <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-foreground">
                {editingEventId ? "Edit Event details" : "Create new event"}
              </h2>
              <p className="mt-3 text-sm font-serif leading-relaxed text-muted-foreground">
                Create reunions, hiring sessions, webinars, or intimate office hours that keep the network in motion.
              </p>
            </div>
            <div className="corner-brackets border border-border bg-background p-3 shadow-sm">
              <Sparkles className="size-5 text-foreground" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="ghost-border bg-background p-4 border border-border">
              <p className="label-mono font-bold text-foreground">UPCOMING EVENTS</p>
              <p className="mt-3 font-serif text-3xl font-bold text-foreground">
                {upcomingEvents}
              </p>
              <p className="mt-2 text-xs font-serif leading-relaxed text-muted-foreground">
                Events still ahead of us in the shared calendar.
              </p>
            </div>
            <div className="ghost-border bg-background p-4 border border-border">
              <p className="label-mono font-bold text-foreground">ALL EVENTS</p>
              <p className="mt-3 font-serif text-3xl font-bold text-foreground">
                {events.length}
              </p>
              <p className="mt-2 text-xs font-serif leading-relaxed text-muted-foreground">
                Total experiences visible to the alumni network right now.
              </p>
            </div>
          </div>

          <div className="border border-border bg-background p-5 mt-4">
            <form
              className="space-y-5"
              onSubmit={form.handleSubmit((values) => {
                if (editingEventId) {
                  updateMutation.mutate({ id: editingEventId, values });
                  return;
                }

                createMutation.mutate(values);
              })}
            >
              <div>
                <p className="font-mono text-foreground uppercase font-bold text-sm tracking-widest">
                  {editingEventId ? "Updating Details" : "Event Listing"}
                </p>
                <p className="mt-1 text-sm font-serif leading-7 text-muted-foreground">
                  Strong event posts make the format, date, and audience clear at a glance.
                </p>
              </div>

              <div className="space-y-2">
                <label className="label-mono text-muted-foreground" htmlFor="title">
                  Event Title
                </label>
                <Input
                  id="title"
                  className="rounded-none border-border bg-card focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground placeholder:text-muted-foreground/50"
                  placeholder="Alumni product leaders AMA"
                  {...form.register("title")}
                />
                {form.formState.errors.title ? (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label className="label-mono text-muted-foreground" htmlFor="date">
                  Date and Time
                </label>
                <Input id="date" type="datetime-local" className="rounded-none border-border bg-card focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground" {...form.register("date")} />
                {form.formState.errors.date ? (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.date.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label
                  className="label-mono text-muted-foreground"
                  htmlFor="description"
                >
                  Description
                </label>
                <Textarea
                  id="description"
                  className="rounded-none border-border bg-card focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground placeholder:text-muted-foreground/50"
                  placeholder="Agenda, venue, access link, and who should join."
                  {...form.register("description")}
                />
                {form.formState.errors.description ? (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                ) : (
                  <p className="form-hint">
                    Mention format, who it is for, and the clearest next step to RSVP.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 mt-8">
                {editingEventId ? (
                  <Button type="button" variant="outline" className="rounded-none border-border font-mono text-xs hover:border-destructive hover:text-destructive text-foreground" onClick={clearEditor}>
                    Cancel
                  </Button>
                ) : null}
                <Button
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="rounded-none font-mono text-xs border border-foreground bg-foreground text-background hover:bg-foreground/80 transition-colors uppercase"
                  type="submit"
                >
                  {editingEventId
                    ? updateMutation.isPending
                      ? "Saving..."
                      : "Save Changes"
                    : createMutation.isPending
                      ? "Posting..."
                      : "Post Event"}
                </Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="p-0 rounded-none ghost-border bg-card border border-border">
          <CardHeader className="px-6 pt-6 sm:px-7 sm:pt-7 relative border-b border-border bg-background">
            <div className="absolute top-0 left-0 w-2 h-full bg-border" />
            <CardTitle className="font-serif tracking-tight text-foreground text-3xl font-bold">Event Feed</CardTitle>
            <CardDescription className="font-serif">
              Browse upcoming gatherings, RSVP with a click, and jump into the alumni moments worth showing up for.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6 sm:px-7 sm:pb-7 pt-6 bg-card">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="gap-2 rounded-none font-mono border-border">
                <CalendarDays className="size-3.5 text-muted-foreground" />
                {events.length} listed
              </Badge>
              <Badge variant="outline" className="gap-2 rounded-none font-mono border-border">
                <Clock3 className="size-3.5 text-muted-foreground" />
                Live realtime updates
              </Badge>
            </div>
          </CardContent>
        </Card>

        {eventsQuery.isError ? (
          <EmptyState
            description={eventsQuery.error.message}
            icon={CalendarDays}
            title="The event board is unavailable right now"
          />
        ) : null}

        {!eventsQuery.isError && events.length === 0 ? (
          <EmptyState
            description="Nothing has been posted yet. Create the first reunion, office hour, or campus meetup from the panel on the left."
            icon={CalendarDays}
            title="No events posted yet"
          />
        ) : null}

        {events.map((event) => {
          const isOwner = event.created_by === currentUserId;

          return (
            <Card key={event.id} className="overflow-hidden p-0 rounded-none ghost-border bg-card hover:border-foreground/30 transition-colors">
              <CardContent className="p-0">
                <div className="grid gap-0 md:grid-cols-[10rem_minmax(0,1fr)]">
                  <div className="flex flex-col justify-between bg-card p-6 border-b md:border-b-0 md:border-r border-border relative">
                    <div>
                      <p className="label-mono text-muted-foreground font-bold">DATE</p>
                      <p className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground uppercase">
                        {new Date(event.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <p className="mt-2 text-sm font-mono text-muted-foreground uppercase">
                        {new Date(event.date).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6 p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-muted-foreground font-mono text-xs tracking-widest font-bold">
                          <CalendarDays className="size-4" />
                          <span>Event Listing</span>
                        </div>
                        <div>
                          <h3 className="font-serif text-3xl font-bold tracking-tight text-foreground">
                            {event.title}
                          </h3>
                          <p className="mt-3 text-sm font-serif leading-relaxed text-muted-foreground">
                            {event.description}
                          </p>
                        </div>
                      </div>
                      {isOwner ? (
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-none border-border font-mono text-xs hover:border-foreground/50 text-foreground"
                            onClick={() => startEditing(event)}
                          >
                            <PencilLine className="size-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-none font-mono text-xs text-destructive hover:bg-destructive/10 hover:text-destructive border-transparent"
                            onClick={() => deleteMutation.mutate(event.id)}
                          >
                            <Trash2 className="size-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    <div className="w-full h-px border-t border-dashed border-border/70 my-2" />

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="corner-brackets p-1">
                          <Avatar className="size-11 rounded-none border border-border">
                            <AvatarImage src={event.creator?.avatar_url || undefined} />
                            <AvatarFallback
                              className="rounded-none bg-background text-muted-foreground font-mono"
                              name={event.creator?.name}
                            />
                          </Avatar>
                        </div>
                        <div>
                          <p className="font-mono text-sm tracking-widest font-bold text-foreground">
                            {event.creator?.name || "Unknown User"}
                          </p>
                          <p className="text-xs font-serif text-muted-foreground">
                            {event.creator?.company || "Alumni Network"}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-4 md:mt-0">
                        <Badge variant="outline" className="gap-2 rounded-none font-mono border-border">
                          <Users className="size-3.5 text-muted-foreground" />
                          {event.rsvpCount} RSVP{event.rsvpCount === 1 ? "" : "s"}
                        </Badge>
                        <Button
                          type="button"
                          variant="default"
                          className={`rounded-none font-mono text-xs uppercase border ${event.userHasRsvped ? 'bg-secondary text-secondary-foreground border-secondary hover:bg-secondary/80' : 'bg-foreground text-background border-foreground hover:bg-foreground/80'}`}
                          onClick={() => rsvpMutation.mutate(event.id)}
                          disabled={rsvpMutation.isPending}
                        >
                          {event.userHasRsvped ? "RSVP CONFIRMED" : "RSVP NOW"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
