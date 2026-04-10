"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareText, Radio, SendHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMessageRealtime } from "@/hooks/use-message-realtime";
import { apiFetch } from "@/lib/api-client";
import {
  dedupeMessages,
  markConversationReadInSummaries,
  mergeMessageIntoConversationSummaries,
} from "@/lib/messages";
import { queryKeys } from "@/lib/query-keys";
import { cn, formatRelativeOrDate } from "@/lib/utils";
import type { ConversationSummary, Message } from "@/types";

export function MessagesClient({
  initialPeerId,
  initialPeerName,
  userId,
}: {
  initialPeerId?: string;
  initialPeerName?: string;
  userId: string;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(
    null,
  );
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useMessageRealtime(userId);

  const conversationsQuery = useQuery({
    queryKey: queryKeys.conversations,
    queryFn: () =>
      apiFetch<{ conversations: ConversationSummary[] }>("/api/messages"),
  });

  const fallbackConversationId = initialPeerId
    ? conversationsQuery.data?.conversations.find(
        (conversation) => conversation.otherParticipant?.id === initialPeerId,
      )?.id ?? null
    : conversationsQuery.data?.conversations[0]?.id ?? null;

  const activeConversationId = selectedConversationId ?? fallbackConversationId;

  const activeConversation = useMemo(
    () =>
      conversationsQuery.data?.conversations.find(
        (conversation) => conversation.id === activeConversationId,
      ) ?? null,
    [activeConversationId, conversationsQuery.data?.conversations],
  );

  const selectedReceiverId =
    activeConversation?.otherParticipant?.id ?? initialPeerId ?? null;
  const selectedReceiverName =
    activeConversation?.otherParticipant?.name ??
    initialPeerName ??
    "New conversation";
  const selectedReceiverCompany =
    activeConversation?.otherParticipant?.company || "Alumni Directory";

  const messagesQuery = useQuery({
    queryKey: queryKeys.messages(activeConversationId),
    enabled: Boolean(activeConversationId),
    queryFn: () =>
      apiFetch<{ messages: Message[] }>(
        `/api/messages?conversationId=${activeConversationId}`,
      ),
  });

  useEffect(() => {
    if (!activeConversationId || !messagesQuery.data) {
      return;
    }

    queryClient.setQueryData<{ conversations: ConversationSummary[] }>(
      queryKeys.conversations,
      (current) => {
        if (!current) {
          return current;
        }

        return {
          conversations: markConversationReadInSummaries(
            current.conversations,
            activeConversationId,
            userId,
          ),
        };
      },
    );
  }, [activeConversationId, messagesQuery.data, queryClient, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeConversationId, messagesQuery.data?.messages.length]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!selectedReceiverId) {
        throw new Error("Choose a recipient before sending a message.");
      }

      return apiFetch<{ conversationId: string; message: Message }>("/api/messages", {
        method: "POST",
        body: JSON.stringify({
          conversationId: activeConversationId ?? undefined,
          receiverId: selectedReceiverId,
          content,
        }),
      });
    },
    onSuccess: ({ conversationId, message }) => {
      setSelectedConversationId(conversationId);
      queryClient.setQueryData<{ messages: Message[] }>(
        queryKeys.messages(conversationId),
        (current) => ({
          messages: dedupeMessages([...(current?.messages ?? []), message]),
        }),
      );

      let foundConversation = false;

      queryClient.setQueryData<{ conversations: ConversationSummary[] }>(
        queryKeys.conversations,
        (current) => {
          if (!current) {
            return current;
          }

          const merged = mergeMessageIntoConversationSummaries(
            current.conversations,
            message,
            userId,
          );

          foundConversation = merged.found;

          return {
            conversations: merged.conversations,
          };
        },
      );

      if (!foundConversation) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.conversations });
      }

      setDraft("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft.trim()) {
      return;
    }

    sendMessageMutation.mutate(draft.trim());
  }

  const conversations = conversationsQuery.data?.conversations ?? [];
  const messages = messagesQuery.data?.messages ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[23rem_minmax(0,1fr)]">
      <Card className="min-h-[72vh] overflow-hidden p-0 rounded-none ghost-border bg-card">
        <CardContent className="flex h-full flex-col p-0 border-b border-border">
          <div className="border-b border-border bg-background px-5 py-5 relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-border" />
            <div className="flex items-start justify-between gap-4 relative">
              <div>
                <Badge variant="secondary" className="rounded-none font-mono tracking-widest text-[0.65rem] uppercase border border-border text-foreground">Inbox</Badge>
                <h3 className="mt-4 font-serif text-3xl font-bold tracking-tight text-foreground">
                  Messages
                </h3>
                <p className="mt-2 text-sm font-serif leading-relaxed text-muted-foreground">
                  Connect with fellow alumni below.
                </p>
              </div>
              <div className="border border-border bg-background p-3 shadow-sm">
                <MessageSquareText className="size-5 text-foreground" />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border border-border bg-muted px-4 py-3">
              <div>
                <p className="label-mono text-foreground font-bold uppercase tracking-widest text-xs">Recent Conversations</p>
                <p className="mt-1 text-sm font-mono text-muted-foreground">
                  {conversationsQuery.isPending
                    ? "LOADING..."
                    : `${conversations.length} CONVERSATION${conversations.length === 1 ? "" : "S"}`}
                </p>
              </div>
            </div>
          </div>

          <ScrollArea className="h-[calc(72vh-212px)] bg-muted/30">
            <div className="space-y-2 p-3">
              {conversationsQuery.isPending
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="border border-border/50 bg-background/50 px-4 py-4"
                    >
                      <Skeleton className="h-16 w-full rounded-none" />
                    </div>
                  ))
                : null}

              {conversations.map((conversation) => {
                const active = conversation.id === activeConversationId;

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    className={cn(
                      "flex w-full items-start gap-3 border px-4 py-4 text-left transition duration-300 rounded-none",
                      active
                        ? "border-primary bg-primary/5 corner-brackets"
                        : "border-transparent hover:border-border hover:bg-background",
                    )}
                    onClick={() => setSelectedConversationId(conversation.id)}
                  >
                    <Avatar className="size-11 rounded-none border border-border">
                      <AvatarImage
                        src={conversation.otherParticipant?.avatar_url || undefined}
                      />
                      <AvatarFallback
                        className="rounded-none bg-background text-muted-foreground font-mono"
                        name={conversation.otherParticipant?.name}
                      />
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate font-mono text-sm font-bold tracking-wide text-foreground">
                          {conversation.otherParticipant?.name || "Unknown User"}
                        </p>
                        <div className="flex items-center gap-2">
                          {active ? <Radio className="size-3.5 text-primary" /> : null}
                          <span className="text-[0.65rem] font-mono tracking-widest text-muted-foreground uppercase">
                            {formatRelativeOrDate(conversation.updatedAt)}
                          </span>
                        </div>
                      </div>
                      <p className="truncate text-xs font-serif leading-relaxed text-muted-foreground mt-1">
                        {conversation.lastMessage?.content || "Say hi..."}
                      </p>
                    </div>
                    {conversation.unreadCount > 0 ? (
                      <span className="flex size-7 items-center justify-center border border-primary bg-primary/10 text-[0.65rem] font-mono font-bold text-primary">
                        {conversation.unreadCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}

              {conversationsQuery.isError ? (
                <div className="p-3">
                  <EmptyState
                    description={conversationsQuery.error.message}
                    icon={MessageSquareText}
                    title="The inbox is unavailable right now"
                  />
                </div>
              ) : null}

              {!conversationsQuery.isPending && conversations.length === 0 ? (
                <div className="p-3">
                  <EmptyState
                    description="Start from the search directory or a public profile to open your first alumni thread."
                    icon={MessageSquareText}
                    title="No conversations yet"
                  />
                </div>
              ) : null}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="min-h-[72vh] overflow-hidden p-0 rounded-none ghost-border bg-card">
        <CardContent className="flex h-full flex-col p-0">
          <div className="border-b border-border bg-background px-5 py-5 sm:px-6 relative">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between relative">
              <div className="flex items-center gap-4">
                <div className="p-1 relative border border-border bg-card">
                  <Avatar className="size-12 rounded-none border border-border">
                    <AvatarImage
                      src={activeConversation?.otherParticipant?.avatar_url || undefined}
                    />
                    <AvatarFallback className="rounded-none bg-background text-muted-foreground font-mono" name={selectedReceiverName} />
                  </Avatar>
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-mono tracking-widest text-sm font-bold text-foreground uppercase">
                      {selectedReceiverName}
                    </h3>
                  </div>
                  <p className="text-xs font-serif text-muted-foreground mt-1 tracking-widest">{selectedReceiverCompany}</p>
                </div>
              </div>
              <div className="border border-border bg-card px-4 py-3 text-[0.70rem] font-mono tracking-widest text-muted-foreground uppercase">
                {activeConversationId
                  ? `${messages.length} MESSAGE${messages.length === 1 ? "" : "S"}`
                  : "SELECT A CONTACT"}
              </div>
            </div>
          </div>

          <ScrollArea className="h-[calc(72vh-236px)] bg-card overflow-hidden relative">
            <div className="space-y-4 px-5 py-5 sm:px-6 relative">
              {!activeConversationId ? (
                <EmptyState
                  description={
                    initialPeerId
                      ? `Starting conversation with ${selectedReceiverName}...`
                      : "Select a conversation from the left to start viewing messages."
                  }
                  icon={MessageSquareText}
                  title={initialPeerId ? "READY TO CHAT" : "NO MESSAGE SELECTED"}
                />
              ) : null}

              {messagesQuery.isPending && activeConversationId
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex",
                        index % 2 === 0 ? "justify-start" : "justify-end",
                      )}
                    >
                      <Skeleton className="h-20 w-64 rounded-none bg-border ghost-border" />
                    </div>
                  ))
                : null}

              {messages.map((message) => {
                const mine = message.sender_id === userId;

                return (
                  <div
                    key={message.id}
                    className={cn("flex", mine ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={
                        mine
                          ? "max-w-[82%] border border-primary/20 bg-primary/5 p-4 text-foreground"
                          : "max-w-[82%] border border-border bg-background p-4 text-foreground"
                      }
                    >
                      <p className="whitespace-pre-wrap font-serif text-sm leading-relaxed">
                        {message.content}
                      </p>
                      <p
                        className={cn(
                          "mt-3 text-[0.60rem] font-mono tracking-widest uppercase border-t border-border/50 pt-2",
                          mine
                            ? "text-primary/70 text-right"
                            : "text-muted-foreground text-left",
                        )}
                      >
                        {formatRelativeOrDate(message.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}

              {messagesQuery.isError ? (
                <div className="border border-destructive/20 bg-destructive/5 p-5 text-xs font-mono font-bold tracking-widest uppercase text-destructive">
                  ERROR: {messagesQuery.error.message}
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          <form className="border-t border-border bg-background p-4 sm:p-5 relative" onSubmit={handleSubmit}>
            <div className="border border-border bg-card p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-3 px-1 border-b border-border/50 pb-2">
                <p className="text-[0.65rem] font-mono tracking-widest uppercase font-bold text-foreground">Write Message</p>
                <p className="text-[0.60rem] uppercase tracking-widest text-muted-foreground font-mono font-bold">
                  [ENTER] TO SEND
                </p>
              </div>
              <div className="flex items-end gap-3">
                <Textarea
                  className="min-h-24 flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 font-serif text-foreground text-sm leading-relaxed resize-none rounded-none"
                  placeholder={
                    selectedReceiverId
                      ? "Type your message..."
                      : "Select a contact to compose a message."
                  }
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  disabled={!selectedReceiverId || sendMessageMutation.isPending}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="rounded-none bg-foreground text-background border border-foreground hover:bg-foreground/80 transition-colors"
                  disabled={
                    !selectedReceiverId ||
                    !draft.trim() ||
                    sendMessageMutation.isPending
                  }
                >
                  <SendHorizontal className="size-4" />
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
