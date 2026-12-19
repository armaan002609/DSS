import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:text-ink-subtle disabled:opacity-60 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-signal-red focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-on-primary hover:bg-primary-hover px-6",
        outline:
          "border border-hairline-strong bg-surface/70 text-ink backdrop-blur-sm hover:border-ink hover:bg-surface-elevated px-6",
        secondary:
          "border border-hairline bg-surface-elevated text-ink hover:bg-surface-card px-5",
        ghost: "text-ink-muted hover:bg-surface-elevated hover:text-ink px-4",
        link: "text-signal-red underline-offset-4 hover:underline rounded-none px-0",
      },
      size: {
        default: "h-10 py-2",
        sm: "h-8 px-4 text-xs",
        lg: "h-12 px-7 text-sm font-semibold",
        icon: "size-9 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
