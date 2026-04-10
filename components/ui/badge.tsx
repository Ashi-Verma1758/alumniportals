import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center border px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "border-[#0a0a0a] bg-[#0a0a0a] text-[#ffffff]",
        secondary: "border-[#c4c7c7] bg-[#f4f3f1] text-[#1a1c1a]",
        outline: "border-[#c4c7c7] bg-transparent text-[#444748]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
