import React from "react";
import { motion, useReducedMotion, type MotionProps } from "motion/react";
import { cn } from "@/lib/utils";

const animationProps: MotionProps = {
  initial: { "--x": "100%" },
  animate: { "--x": "-100%" },
  whileTap: { scale: 0.98 },
  transition: {
    repeat: Infinity,
    repeatType: "loop",
    repeatDelay: 1.4,
    duration: 2.2,
    ease: [0.16, 1, 0.3, 1],
  },
};

const reducedAnimationProps: MotionProps = {
  initial: { "--x": "100%" },
  animate: { "--x": "100%" },
  transition: { duration: 0 },
};

interface ShinyButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof MotionProps>,
    MotionProps {
  children: React.ReactNode;
  className?: string;
}

export const ShinyButton = React.forwardRef<HTMLButtonElement, ShinyButtonProps>(
  ({ children, className, ...props }, ref) => {
    const reduceMotion = useReducedMotion();

    return (
      <motion.button
        ref={ref}
        className={cn(
          "relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-signal-red/70 bg-primary px-7 py-3.5 text-sm font-semibold text-on-primary transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-signal-red focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          className
        )}
        {...(reduceMotion ? reducedAnimationProps : animationProps)}
        {...props}
      >
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
        {!reduceMotion && (
          <span
            aria-hidden="true"
            style={{
              mask: "linear-gradient(var(--color-ink), var(--color-ink)) content-box exclude, linear-gradient(var(--color-ink), var(--color-ink))",
              WebkitMask:
                "linear-gradient(var(--color-ink), var(--color-ink)) content-box exclude, linear-gradient(var(--color-ink), var(--color-ink))",
              backgroundImage:
                "linear-gradient(-75deg, rgba(255,255,255,0.05) calc(var(--x) + 18%), rgba(255,255,255,0.45) calc(var(--x) + 25%), rgba(255,255,255,0.05) calc(var(--x) + 32%))",
            }}
            className="pointer-events-none absolute inset-0 z-10 block rounded-[inherit] p-px"
          />
        )}
      </motion.button>
    );
  }
);

ShinyButton.displayName = "ShinyButton";
