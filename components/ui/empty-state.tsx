import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function EmptyState({
  action,
  className,
  description,
  icon: Icon,
  title,
}: {
  action?: React.ReactNode;
  className?: string;
  description: string;
  icon: LucideIcon;
  title: string;
}) {
  return (
    <Card className={cn("p-0 rounded-none ghost-border bg-background border border-border border-dashed shadow-none", className)}>
      <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center sm:p-10 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.02)_0%,transparent_100%)] pointer-events-none" />
        <div className="flex size-14 items-center justify-center border border-primary/20 bg-primary/10 text-primary corner-brackets relative z-10">
          <Icon className="size-6" />
        </div>
        <div className="max-w-xl space-y-2 relative z-10">
          <h3 className="font-mono text-sm tracking-widest font-bold uppercase text-foreground">
            {title}
          </h3>
          <p className="text-xs font-serif leading-relaxed text-muted-foreground uppercase">{description}</p>
        </div>
        {action ? <div className="pt-2 relative z-10">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
