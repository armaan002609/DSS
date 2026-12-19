import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface TopNotchedChromeProps {
  withBottomNotch?: boolean;
}

const NAV_ITEMS = [
  { label: "Courses", to: "/courses" },
  { label: "Services", to: "/services" },
  { label: "Internships", to: "/internships" },
  { label: "Company", to: "/about" },
];

/**
 * Shared Nightward-inspired notched obsidian header strip (logo tab, stage nav pill,
 * Cart + Book Audit tabs, and CSS radial concave fillets).
 */
export function TopNotchedChrome({ withBottomNotch = false }: TopNotchedChromeProps) {
  const { items, setDrawerOpen } = useCart();
  const { pathname } = useLocation();

  return (
    <>
      <div className="nw-tab nw-tab-logo" aria-hidden="true" />
      <div className="nw-tab nw-tab-right" aria-hidden="true" />
      {withBottomNotch && <div className="nw-tab nw-tab-crazy" aria-hidden="true" />}

      <div className="nw-fillet nw-f1" aria-hidden="true" />
      <div className="nw-fillet nw-f2" aria-hidden="true" />
      <div className="nw-fillet nw-f3" aria-hidden="true" />
      <div className="nw-fillet nw-f4" aria-hidden="true" />
      {withBottomNotch && (
        <>
          <div className="nw-fillet nw-f5" aria-hidden="true" />
          <div className="nw-fillet nw-f6" aria-hidden="true" />
        </>
      )}

      <Link className="nw-logo" to="/">
        <img
          src="/images/white-logo.png"
          alt="Dark Space Security logo"
          className="h-[calc(30*var(--u))] w-auto object-contain"
        />
        <span>
          DarkSpace<span className="text-signal-red">Security</span>
        </span>
      </Link>

      <nav className="nw-nav-pill" aria-label="Hero primary navigation">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.to ||
            pathname.startsWith(`${item.to}/`) ||
            (item.to === "/about" && pathname.startsWith("/resources/"));
          return (
            <Link
              key={item.to}
              to={item.to}
              className={active ? "underline decoration-primary decoration-2 underline-offset-4" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="nw-top-actions">
        <button
          type="button"
          className="nw-pill-secondary cursor-pointer"
          onClick={() => setDrawerOpen(true)}
          aria-label={`Open cart (${items.length} items)`}
        >
          <ShoppingBag size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Cart</span>
          <span className="font-mono text-terminal-teal">{items.length}</span>
        </button>

        <Link className="nw-pill-connect" to="/contact">
          <span className="nw-circle" aria-hidden="true">
            <ArrowRight size={13} />
          </span>
          <span>Book Audit</span>
        </Link>
      </div>
    </>
  );
}

interface SubpageHeroProps {
  title: string;
  highlight?: string;
  subtitle: string;
  backTo?: string;
  backLabel?: string;
  actionTo?: string;
  actionLabel?: string;
  children?: React.ReactNode;
}

/**
 * Framed notched hero header for every subpage so all routes match the Home hero aesthetic.
 */
export function SubpageHero({
  title,
  highlight,
  subtitle,
  backTo,
  backLabel,
  actionTo,
  actionLabel,
  children,
}: SubpageHeroProps) {
  return (
    <section className="nw-hero nw-hero-sub" aria-label={title}>
      <div className="nw-stage">
        <div className="nw-hero-sub-copy">
          <div className="min-w-0 space-y-4">
            {backTo && backLabel && (
              <Link
                to={backTo}
                className="text-stage-ink inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                {backLabel}
              </Link>
            )}
            <h1>
              {title}
              {highlight && (
                <>
                  {" "}
                  <span className="text-primary">{highlight}</span>
                </>
              )}
            </h1>
            {actionTo && actionLabel && (
              <div className="pt-1">
                <Link
                  to={actionTo}
                  className="text-stage-ink inline-flex items-center gap-2.5 text-sm font-medium hover:opacity-75"
                >
                  <span className="nw-circle size-7 bg-primary text-on-primary" aria-hidden="true">
                    <ArrowRight size={13} />
                  </span>
                  <span>{actionLabel}</span>
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="nw-hero-sub-desc">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>

      <TopNotchedChrome />
    </section>
  );
}
