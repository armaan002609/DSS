import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Award, BookOpen, CheckCircle2, Lock, Search, ShieldCheck, Terminal } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";

export function CertificateVerifyPage() {
  const toast = useToast();
  const [certId, setCertId] = useState("");
  const [checkedId, setCheckedId] = useState<string | null>(null);

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = certId.trim();
    if (!cleaned) {
      toast.error("Enter a Dark Space Security certificate ID.");
      return;
    }
    setCheckedId(cleaned);
  };

  return (
    <div>
      <SubpageHero
        title="Verify"
        highlight="Certificate"
        subtitle="Look up issued Dark Space Security training and internship completion credentials."
        actionTo="/internships"
        actionLabel="Explore Internships"
      />

      <section className="dss-vault-panel">
        <div className="dss-panel-inner grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <h2 className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl">
              Credential Lookup
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Enter the official credential number printed at the bottom-left of any Dark Space Security certificate.
            </p>

            <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
                  aria-hidden="true"
                />
                <Input
                  value={certId}
                  onChange={(e) => setCertId(e.target.value)}
                  placeholder="e.g. DSS-INT-2026-0419"
                  className="pl-10"
                  aria-label="Certificate ID"
                />
              </div>
              <Button type="submit" size="lg">
                Verify ID
              </Button>
            </form>

            {checkedId && (
              <div className="border-l-2 border-l-terminal-teal bg-surface p-4 text-sm text-ink-muted">
                Verification request staged for <span className="font-mono text-ink">{checkedId}</span>. Live Firestore record validation connects in Phase 4 deployment.
              </div>
            )}
          </div>

          <div className="overflow-hidden border border-hairline bg-surface lg:col-span-6">
            <img
              src="/images/certificate-preview.jpg"
              alt="Official Dark Space Security Internship Certificate Specimen"
              className="w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function PaymentPage() {
  const { items, subtotal, removeItem, clearCart } = useCart();
  const toast = useToast();
  const [applyOffer, setApplyOffer] = useState(false);

  const hasEligibleNonCyber = items.some((item) => !item.cyberDiscountExcluded);
  const eligibleSubtotal = items
    .filter((item) => !item.cyberDiscountExcluded)
    .reduce((sum, item) => sum + item.price, 0);

  const discount = applyOffer && hasEligibleNonCyber ? Math.round(eligibleSubtotal * 0.1) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const gst = Math.round(discountedSubtotal * 0.18);
  const total = discountedSubtotal + gst;

  const handleCreateOrder = async () => {
    if (total <= 0) {
      toast.error("Add a program or service to checkout first.");
      return;
    }
    try {
      const res = await fetch("/api/create-order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total * 100, currency: "INR" }),
      });
      if (!res.ok) throw new Error("PHP gateway unavailable in preview");
      const data = (await res.json()) as { id?: string };
      toast.success(`Razorpay order ${data.id || "created"} ready.`);
    } catch {
      toast.info(
        "Order preview ready. In production on Apache/PHP, this posts to /api/create-order.php and verifies signatures via /api/verify-payment.php."
      );
    }
  };

  return (
    <div>
      <SubpageHero
        title="Checkout"
        highlight="Summary"
        subtitle="Review selected courses, GST calculation, and Razorpay order readiness."
        backTo="/courses"
        backLabel="Browse courses"
      />

      <section className="dss-vault-panel" aria-label="Checkout summary">
        <div className="dss-panel-inner grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {items.length === 0 ? (
              <div className="border-y border-white/20 py-12 text-center">
                <p className="text-sm text-ink-muted">Your checkout cart is empty.</p>
                <Button asChild variant="outline" className="mt-4">
                  <Link to="/courses">Select a Course or Service</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-hairline border-y border-white/20">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-terminal-teal">{item.type}</span>
                        {item.cyberDiscountExcluded && (
                          <Badge variant="outline">Campaign Discount Excluded</Badge>
                        )}
                      </div>
                      <p className="mt-1 text-base font-semibold text-ink">{item.name}</p>
                      <p className="font-mono text-sm text-signal-red tabular-nums">
                        {formatINR(item.price)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-white/20 pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <h2 className="font-display text-2xl font-semibold text-ink">Order Breakdown</h2>

            {items.length > 0 && (
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 border border-hairline bg-surface p-3.5 text-xs text-ink-muted">
                <input
                  type="checkbox"
                  checked={applyOffer}
                  onChange={(e) => setApplyOffer(e.target.checked)}
                  disabled={!hasEligibleNonCyber}
                  className="mt-0.5 accent-primary"
                />
                <span>
                  Apply 10% non-cyber campaign allowance{" "}
                  {!hasEligibleNonCyber && "(Not applicable to Cyber Security / VAPT items)"}
                </span>
              </label>
            )}

            <dl className="mt-6 space-y-3 text-sm tabular-nums">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal</dt>
                <dd className="font-mono">{formatINR(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-terminal-teal">
                  <dt>Campaign Allowance</dt>
                  <dd className="font-mono">-{formatINR(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <dt>GST (18%)</dt>
                <dd className="font-mono">{formatINR(gst)}</dd>
              </div>
              <div className="flex justify-between border-t border-white/20 pt-4 text-base font-bold text-ink">
                <dt>Total Payable</dt>
                <dd className="font-mono text-signal-red">{formatINR(total)}</dd>
              </div>
            </dl>

            <div className="mt-6 space-y-2.5">
              <Button size="lg" className="w-full" onClick={handleCreateOrder}>
                <Lock size={15} aria-hidden="true" />
                Pay with Razorpay
              </Button>
              {items.length > 0 && (
                <Button variant="ghost" size="sm" className="w-full" onClick={clearCart}>
                  Clear Cart
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function DashboardPage() {
  const [signedInUser] = useState<string | null>(null);

  return (
    <div>
      <SubpageHero
        title="Student"
        highlight="Portal"
        subtitle="Sign in with your Firebase account to load active cohorts, labs, and verified certificates."
      >
        <div className="flex gap-2.5 pt-2">
          <Button asChild variant="outline" size="sm" className="border-stage-ink text-stage-ink bg-transparent hover:bg-canvas/10">
            <Link to="/login">Sign In</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/signup">Create Account</Link>
          </Button>
        </div>
      </SubpageHero>

      <section className="dss-vault-panel" aria-label="Portal overview">
        <div className="dss-panel-inner">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="courses">My Programs</TabsTrigger>
              <TabsTrigger value="certificates">Certificates</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8 pt-4">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {[
                  { icon: BookOpen, label: "Enrolled Programs", val: signedInUser ? "2" : "00" },
                  { icon: CheckCircle2, label: "Completed Labs", val: signedInUser ? "6" : "00" },
                  { icon: Award, label: "Verified Certificates", val: signedInUser ? "1" : "00" },
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <article key={stat.label} className="dss-notched-card">
                      <div className="flex items-center justify-between pr-5">
                        <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                        <Icon size={17} className="text-terminal-teal" aria-hidden="true" />
                      </div>
                      <div className="p-6">
                        <span className="text-xs text-ink-subtle">{stat.label}</span>
                        <p className="mt-2 font-mono text-3xl font-bold text-ink tabular-nums">
                          {stat.val}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="border-t border-white/20 pt-6">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Terminal size={17} className="text-terminal-teal" aria-hidden="true" />
                  Portal Status
                </div>
                <p className="mt-2 text-sm text-ink-muted">
                  Role dashboards (Student, Instructor, Admin) integrate with Firebase Auth and Firestore security rules during Phase 4 deployment.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="courses" className="pt-6">
              <div className="border-y border-white/20 py-10 text-center">
                <p className="text-sm text-ink-muted">No active local session detected.</p>
                <Button asChild className="mt-4">
                  <Link to="/courses">Browse Training Tracks</Link>
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="certificates" className="pt-6">
              <div className="border-y border-white/20 py-10 text-center">
                <p className="text-sm text-ink-muted">
                  Completed internship and course certificates appear here once verified by your instructor.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}

export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.info(
      `Firebase Auth (${mode}) connects using project configuration in website/firebase-config.js during Phase 4.`
    );
  };

  return (
    <div>
      <SubpageHero
        title={mode === "login" ? "Portal" : "Create"}
        highlight={mode === "login" ? "Sign In" : "Account"}
        subtitle="Access enrolled cohorts, curriculum roadmaps, and mentor feedback."
        backTo="/dashboard"
        backLabel="Portal overview"
      />

      <section className="dss-vault-panel" aria-label="Authentication form">
        <div className="dss-panel-inner flex justify-center">
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">
            <div className="flex items-center gap-2.5 border-b border-white/20 pb-4">
              <ShieldCheck size={22} className="text-signal-red" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-ink">
                {mode === "login" ? "Sign In to Portal" : "Create Student Account"}
              </h2>
            </div>

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-ink-muted">
                Email Address
              </label>
              <Input
                id="auth-email"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="auth-pass" className="mb-1.5 block text-xs font-medium text-ink-muted">
                Password
              </label>
              <Input
                id="auth-pass"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" size="lg" className="w-full">
              {mode === "login" ? "Sign In" : "Create Account"}
            </Button>

            <p className="text-center text-xs text-ink-subtle">
              {mode === "login" ? (
                <>
                  New here?{" "}
                  <Link to="/signup" className="text-signal-red hover:underline">
                    Create an account
                  </Link>
                </>
              ) : (
                <>
                  Already enrolled?{" "}
                  <Link to="/login" className="text-signal-red hover:underline">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
