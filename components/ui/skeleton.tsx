import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse bg-primary/10 border border-primary/20 corner-brackets rounded-none",
        className,
      )}
    />
  );
}
