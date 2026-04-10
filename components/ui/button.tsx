import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-bold tracking-wider uppercase transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[#000000]/20 focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf9f6] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0a0a0a] text-[#ffffff] border border-[#0a0a0a] hover:bg-[#1c1b1b] active:bg-[#000000]",
        secondary:
          "bg-[#f4f3f1] text-[#1a1c1a] border border-[#c4c7c7] hover:bg-[#e9e8e5] hover:border-[#747878]",
        outline:
          "bg-transparent text-[#1a1c1a] border border-[#c4c7c7] hover:bg-[#f4f3f1] hover:border-[#747878]",
        ghost:
          "bg-transparent text-[#444748] border border-transparent hover:bg-[#f4f3f1] hover:text-[#1a1c1a]",
        destructive:
          "bg-[#ba1a1a] text-[#ffffff] border border-[#ba1a1a] hover:bg-[#93000a]",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";

export { Button, buttonVariants };
