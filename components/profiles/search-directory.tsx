"use client";

import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Compass, Search, SlidersHorizontal } from "lucide-react";

import { ProfileCard } from "@/components/profiles/profile-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Profile, SearchResultMeta, SearchSortOption } from "@/types";

export function SearchDirectory({ currentUserId }: { currentUserId: string }) {
  const [query, setQuery] = useState("");
  const [company, setCompany] = useState("");
  const [batch, setBatch] = useState("");
  const [sort, setSort] = useState<SearchSortOption>("relevance");
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);
  const deferredCompany = useDeferredValue(company);
  const deferredBatch = useDeferredValue(batch);

  const searchQuery = useQuery({
    queryKey: queryKeys.directorySearch({
      query: deferredQuery,
      company: deferredCompany,
      batch: deferredBatch,
      sort,
      page,
    }),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (deferredQuery) params.set("query", deferredQuery);
      if (deferredCompany) params.set("company", deferredCompany);
      if (deferredBatch) params.set("batch", deferredBatch);
      params.set("sort", sort);
      params.set("page", String(page));

      return apiFetch<{ profiles: Profile[]; meta: SearchResultMeta }>(
        `/api/search?${params.toString()}`,
      );
    },
    placeholderData: (previousData) => previousData,
  });

  const profiles = searchQuery.data?.profiles ?? [];
  const meta = searchQuery.data?.meta;
  const activeFilterCount = [query, company, batch].filter((value) => value.trim()).length;

  function resetFilters() {
    setQuery("");
    setCompany("");
    setBatch("");
    setSort("relevance");
    setPage(1);
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.33fr_0.67fr]">
      <Card className="h-fit overflow-hidden p-0 ghost-border 2xl:sticky 2xl:top-32 rounded-none bg-card">
        <CardHeader className="bg-primary/5 px-6 pt-6 sm:px-7 sm:pt-7 relative border-b border-border">
          <div className="absolute top-0 left-0 w-2 h-full bg-foreground" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <Badge variant="secondary" className="rounded-none font-mono uppercase tracking-widest text-[#0a0a0a]">Directory</Badge>
              <CardTitle className="mt-4 font-serif text-foreground tracking-tight text-xl uppercase">Find Alumni</CardTitle>
            </div>
            <div className="border border-border bg-muted p-3 text-foreground corner-brackets">
              <SlidersHorizontal className="size-5" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5 px-6 pb-6 sm:px-7 sm:pb-7">
          <div className="space-y-2">
            <label className="label-mono text-muted-foreground uppercase tracking-widest font-bold" htmlFor="query">
              Keyword Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-foreground" />
              <Input
                id="query"
                className="pl-11 rounded-none border-border bg-background focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground placeholder:text-muted-foreground/50 transition-colors"
                placeholder="React, growth, Priya..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <div className="space-y-2">
              <label className="label-mono text-muted-foreground uppercase tracking-widest font-bold" htmlFor="company">
                Company
              </label>
              <Input
                id="company"
                className="rounded-none border-border bg-background focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground placeholder:text-muted-foreground/50 transition-colors"
                placeholder="Atlas Labs"
                value={company}
                onChange={(event) => {
                  setCompany(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-2">
              <label className="label-mono text-muted-foreground uppercase tracking-widest font-bold" htmlFor="batch">
                Class Year
              </label>
              <Input
                id="batch"
                className="rounded-none border-border bg-background focus-visible:border-foreground focus-visible:ring-0 font-mono text-foreground placeholder:text-muted-foreground/50 transition-colors"
                inputMode="numeric"
                placeholder="2018"
                value={batch}
                onChange={(event) => {
                  setBatch(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="label-mono text-muted-foreground uppercase tracking-widest font-bold" htmlFor="sort">
              Sort By
            </label>
            <select
               id="sort"
               className="flex h-12 w-full rounded-none border border-border bg-background px-4 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-foreground focus-visible:ring-0 font-mono"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SearchSortOption);
                setPage(1);
              }}
            >
              <option value="relevance">Relevance</option>
              <option value="name">Name</option>
              <option value="batch_desc">Newest First</option>
              <option value="batch_asc">Oldest First</option>
              <option value="recent">Recently updated</option>
            </select>
          </div>

          <div className="ghost-border p-4 bg-muted">
            <p className="label-mono text-foreground font-bold uppercase tracking-widest font-bold">Search Tips</p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground font-serif">
              Search by name, skill, company, or class year. Start broad, then add another filter if you need fewer results.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 ghost-border p-4 bg-muted">
            <div>
              <p className="label-mono text-secondary font-bold uppercase tracking-widest">Active Filters</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {activeFilterCount === 0
                  ? "No active filters yet"
                  : `${activeFilterCount} active filter${activeFilterCount === 1 ? "" : "s"}`}
              </p>
            </div>
             <Button
              type="button"
              variant="outline"
              className="rounded-none border-border hover:bg-destructive hover:text-destructive-foreground hover:border-destructive font-mono text-xs uppercase"
              onClick={resetFilters}
              disabled={activeFilterCount === 0 && sort === "relevance"}
            >
              Clear all
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="p-0 rounded-none ghost-border bg-card">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 border-b border-border bg-muted">
            <div className="space-y-2">
              <Badge variant="secondary" className="rounded-none font-mono uppercase tracking-widest text-[#0a0a0a]">Results</Badge>
              <p className="text-sm font-serif leading-7 text-muted-foreground">
                {searchQuery.isFetching
                  ? "Refreshing alumni matches..."
                  : meta
                    ? `Page ${meta.page} - up to ${meta.pageSize} alumni profiles`
                    : "Start with a name, skill, company, or class year."}
              </p>
              {activeFilterCount > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {query ? <Badge variant="outline" className="rounded-none font-mono tracking-widest">SEARCH: {query}</Badge> : null}
                  {company ? <Badge variant="outline" className="rounded-none font-mono tracking-widest">COMPANY: {company}</Badge> : null}
                  {batch ? <Badge variant="outline" className="rounded-none font-mono tracking-widest">YEAR: {batch}</Badge> : null}
                </div>
              ) : null}
            </div>
            {meta ? (
               <div className="flex items-center gap-2">
                 <Button
                  type="button"
                  variant="outline"
                  className="rounded-none border-border font-mono text-xs uppercase hover:bg-border/30 transition-colors font-bold"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1 || searchQuery.isFetching}
                >
                  PREV
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-none font-mono text-xs uppercase bg-foreground text-background hover:bg-foreground/80 transition-colors font-bold"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={!meta.hasNextPage || searchQuery.isFetching}
                >
                  NEXT
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {searchQuery.isPending
            ? Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-[24rem] w-full rounded-none bg-card ghost-border" />
              ))
            : null}

          {searchQuery.isError ? (
            <EmptyState
              className="md:col-span-2"
              description={searchQuery.error.message}
              icon={Compass}
              title="Search results are unavailable right now"
            />
          ) : null}

          {!searchQuery.isPending && !searchQuery.isError && profiles.length === 0 ? (
            <EmptyState
              className="md:col-span-2"
              description="Try using fewer filters or a broader skill, company, or class year."
              icon={Compass}
              title="No alumni matched those filters"
            />
          ) : null}

          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              currentUserId={currentUserId}
              profile={profile}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
