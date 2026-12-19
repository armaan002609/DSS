import { CheckCircle2 } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { INTERNSHIP_TRACKS } from "@/data/catalog";
import { formatINR } from "@/lib/utils";

const STEPS = [
  { step: "/01", title: "Select Duration or Domain", desc: "Pick 4, 8, 12, or 24 weeks aligned to your schedule." },
  { step: "/02", title: "Onboarding & Lab Access", desc: "Receive cohort mentor assignment and workspace access." },
  { step: "/03", title: "Live Project Execution", desc: "Build, test, audit, and document real scenarios." },
  { step: "/04", title: "Certification & Review", desc: "Complete final assessment and receive verified credentials." },
];

export function InternshipsPage() {
  const { addItem } = useCart();
  const durationTracks = INTERNSHIP_TRACKS.filter((t) => typeof t.weeks === "number");
  const domainTracks = INTERNSHIP_TRACKS.filter((t) => typeof t.weeks !== "number");

  return (
    <div>
      <SubpageHero
        title="Internship"
        highlight="Programs"
        subtitle="4 to 24 week training internships pairing practical lab execution with mentor code and security reviews."
        actionTo="/verify-certificate"
        actionLabel="Verify a Certificate"
      />

      {/* STAGE WORKFLOW STRIP */}
      <section className="dss-vault-panel" aria-label="Onboarding workflow">
        <div className="dss-panel-inner">
          <div className="grid grid-cols-1 divide-y divide-hairline border-y border-white/20 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.step} className="p-6">
                <span className="font-mono text-sm font-medium text-signal-red tabular-nums">
                  {s.step}
                </span>
                <h2 className="mt-2 font-display text-lg font-semibold text-ink">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DURATION TRACKS */}
      <section className="dss-vault-panel" aria-labelledby="duration-heading">
        <div className="dss-panel-inner">
          <div className="border-b border-white/20 pb-8">
            <h2 id="duration-heading" className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl">
              Flexible Duration Tracks
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Choose the intensity that matches your semester schedule or placement goals.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {durationTracks.map((track, idx) => (
              <article key={track.id} className="dss-notched-card">
                <div>
                  <div className="flex items-center justify-between pr-4">
                    <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                    <Badge variant="signal">{track.weeks} Weeks</Badge>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-semibold text-ink">{track.title}</h3>
                    <p className="mt-1 font-mono text-2xl font-bold text-terminal-teal tabular-nums">
                      {formatINR(track.price)}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">{track.summary}</p>
                    <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                      {track.focus.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-ink-muted">
                          <CheckCircle2 size={13} className="shrink-0 text-terminal-teal" aria-hidden="true" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-hairline px-6 py-4">
                  <Button
                    className="w-full"
                    onClick={() =>
                      addItem({
                        id: track.id,
                        name: track.title,
                        price: track.price,
                        type: "Internship",
                        cyberDiscountExcluded: false,
                      })
                    }
                  >
                    Add to Cart
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* DOMAIN SPECIALIZATIONS */}
      <section className="dss-vault-panel" aria-labelledby="domain-heading">
        <div className="dss-panel-inner">
          <div className="border-b border-white/20 pb-8">
            <h2 id="domain-heading" className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl">
              Domain Specializations
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Role-focused project tracks aligned with Red/Blue team, full-stack, and AI teams.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {domainTracks.map((track, idx) => (
              <article key={track.id} className="dss-notched-card">
                <div>
                  <div className="flex items-center justify-between pr-4">
                    <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                    <span className="font-mono text-sm font-semibold text-terminal-teal tabular-nums">
                      {formatINR(track.price)}
                    </span>
                  </div>
                  <div className="p-6">
                    <Badge variant="teal">Domain Track</Badge>
                    <h3 className="mt-3 font-display text-xl font-semibold text-ink">{track.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{track.summary}</p>
                    <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                      {track.focus.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-ink-muted">
                          <CheckCircle2 size={13} className="shrink-0 text-terminal-teal" aria-hidden="true" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-hairline px-6 py-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      addItem({
                        id: track.id,
                        name: track.title,
                        price: track.price,
                        type: "Internship",
                        cyberDiscountExcluded: track.slug.includes("cyber"),
                      })
                    }
                  >
                    Enroll in Track
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
