import type { SearchSortOption } from "@/types";

export const queryKeys = {
  meProfile: ["me-profile"] as const,
  conversations: ["conversations"] as const,
  messages: (conversationId: string | null) =>
    ["messages", conversationId ?? "draft"] as const,
  eventsFeed: ["events-feed"] as const,
  directorySearch: (params: {
    query: string;
    company: string;
    batch: string;
    sort: SearchSortOption;
    page: number;
  }) =>
    [
      "directory-search",
      params.query,
      params.company,
      params.batch,
      params.sort,
      params.page,
    ] as const,
};
