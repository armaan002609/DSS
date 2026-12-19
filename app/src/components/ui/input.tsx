import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-sm border border-hairline bg-surface-elevated px-3.5 py-2 text-sm text-ink placeholder:text-ink-subtle transition-[border-color,background-color] outline-none focus-visible:border-signal-red focus-visible:ring-2 focus-visible:ring-signal-red/40 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
