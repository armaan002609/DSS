import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowRight, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

const PILL_LINKS = [
  { label: "Home", to: "/" },
  { label: "Courses", to: "/courses" },
  { label: "Services", to: "/services" },
  { label: "Internships", to: "/internships" },
  { label: "Company", to: "/about" },
];

export function Navbar() {
  const { items, setDrawerOpen } = useCart();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const isHome = pathname === "/";
  useEffect(() => {
    const threshold = isHome ? 640 : 320;
    const onScroll = () => setPastHero(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const hideOnTop = !pastHero && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-[calc(15*var(--u))] pt-[calc(10*var(--u))] transition-[transform,opacity] duration-200",
        hideOnTop && "-translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <div className="relative overflow-hidden rounded-[calc(22*var(--u))] border border-hairline-strong bg-canvas/95 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 font-display text-base font-semibold tracking-tight text-ink sm:text-lg"
          >
            <img
              src="/images/white-logo.png"
              alt="Dark Space Security logo"
              className="h-7 w-auto object-contain"
            />
            <span>
              DarkSpace<span className="text-signal-red">Security</span>
            </span>
          </Link>

          {/* Identical curved pale-grey stage pill echoing the Hero top nav */}
          <nav
            aria-label="Primary navigation"
            className="bg-stage-pill border-stage-ink hidden h-10 items-center gap-1 rounded-full border px-2 lg:flex"
          >
            {PILL_LINKS.map((link) => {
              const active =
                link.to === "/"
                  ? pathname === "/"
                  : pathname === link.to ||
                    pathname.startsWith(`${link.to}/`) ||
                    (link.to === "/about" && pathname.startsWith("/resources/"));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "rounded-full px-4 py-1 text-sm font-medium transition-opacity duration-150 hover:opacity-65",
                    active && "underline decoration-primary decoration-2 underline-offset-4"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Identical right action pills matching TopNotchedChrome */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open cart (${items.length} items)`}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-transparent px-3.5 text-sm text-ink transition-colors hover:border-signal-red"
            >
              <ShoppingBag size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <span className="font-mono text-terminal-teal tabular-nums">{items.length}</span>
            </button>

            <Link
              to="/contact"
              className="hidden h-9 items-center gap-2 rounded-full border border-ink pl-2 pr-4 text-sm font-medium text-ink transition-colors hover:border-signal-red sm:inline-flex"
            >
              <span
                className="nw-circle text-stage-ink size-5 bg-ink"
                aria-hidden="true"
              >
                <ArrowRight size={12} />
              </span>
              <span>Book Audit</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-hairline bg-surface text-ink lg:hidden"
            >
              {mobileOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Scroll progress bar */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollScaleX }}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-primary via-signal-red to-terminal-teal"
        />

        {/* Mobile menu inside floating obsidian header */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="mt-3 grid grid-cols-2 gap-2 border-t border-hairline pt-3 lg:hidden"
          >
            {PILL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-full border px-4 py-2 text-center text-sm font-medium",
                  pathname === item.to
                    ? "border-signal-red bg-surface-elevated text-ink"
                    : "border-hairline bg-surface text-ink-muted"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="col-span-2 rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-on-primary"
            >
              Book Audit / Contact
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
