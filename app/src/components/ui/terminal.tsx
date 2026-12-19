import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export function Terminal({
  children,
  title = "dss-lab — zsh",
  className,
}: {
  children: React.ReactNode;
  title?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.25, once: true });

  return (
    <div
      ref={ref}
      className={cn(
        "w-full overflow-hidden border border-hairline bg-surface font-mono text-xs sm:text-sm",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-hairline bg-surface-elevated px-4 py-2.5">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-signal-red/80" />
          <span className="size-2.5 rounded-full bg-warning/80" />
          <span className="size-2.5 rounded-full bg-success/80" />
        </div>
        <span className="text-xs text-ink-subtle">{title}</span>
        <span className="text-xs text-terminal-teal">live lab</span>
      </div>
      <div className="space-y-2 p-4 leading-relaxed text-ink-muted" data-active={inView}>
        {children}
      </div>
    </div>
  );
}

export function TerminalLine({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={cn("font-mono", className)}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.9, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn("font-mono", className)}
    >
      {children}
    </motion.div>
  );
}

export function TypingCommand({
  command,
  className,
}: {
  command: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [text, setText] = useState(command);

  useEffect(() => {
    if (reduceMotion || !inView) return;
    let i = 0;
    setText("");
    const timer = window.setInterval(() => {
      i += 1;
      setText(command.slice(0, i));
      if (i >= command.length) window.clearInterval(timer);
    }, 20);
    return () => window.clearInterval(timer);
  }, [command, inView, reduceMotion]);

  return (
    <span ref={ref} className={cn("text-ink", className)}>
      {text}
    </span>
  );
}
