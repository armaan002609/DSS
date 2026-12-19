import { Link } from "react-router-dom";
import { Trash2, X, ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, removeItem, clearCart, subtotal } = useCart();

  if (!drawerOpen) return null;

  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-canvas/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Program and Service Cart"
    >
      <div
        className="fixed inset-0"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-surface">
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-signal-red" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">
              Enrollment Cart ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="rounded-sm p-1.5 text-ink-subtle hover:bg-surface-elevated hover:text-ink cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-ink">Your cart is empty.</p>
              <p className="mt-1 text-xs text-ink-subtle">
                Add any training track, internship, or security service to calculate GST and proceed to Razorpay checkout.
              </p>
              <Button asChild variant="outline" className="mt-5" onClick={() => setDrawerOpen(false)}>
                <Link to="/courses">Browse Courses</Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-md border border-hairline bg-surface-elevated p-4"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-ink-subtle">{item.type}</span>
                    <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                    {item.meta && <p className="text-xs text-ink-muted">{item.meta}</p>}
                    <p className="mt-1 font-mono text-sm font-medium text-signal-red tabular-nums">
                      {formatINR(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-xs p-1.5 text-ink-subtle hover:bg-surface-card hover:text-signal-red cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-hairline bg-surface-elevated p-6">
            <div className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-mono">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>GST (18%)</span>
                <span className="font-mono">{formatINR(gst)}</span>
              </div>
              <div className="flex justify-between border-t border-hairline pt-2 text-base font-semibold text-ink">
                <span>Total</span>
                <span className="font-mono text-signal-red">{formatINR(total)}</span>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="ghost" size="sm" onClick={clearCart}>
                Clear
              </Button>
              <Button asChild className="flex-1" onClick={() => setDrawerOpen(false)}>
                <Link to="/payment">
                  Proceed to Checkout
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
