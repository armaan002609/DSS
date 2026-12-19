import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/context/CartContext";
import { SERVICES, type ServiceItem } from "@/data/catalog";
import { formatINR } from "@/lib/utils";

export function ServicesPage() {
  const { addItem } = useCart();
  const [cat, setCat] = useState<"All" | ServiceItem["category"]>("All");

  const filtered = cat === "All" ? SERVICES : SERVICES.filter((s) => s.category === cat);

  return (
    <div>
      <SubpageHero
        title="Security & IT"
        highlight="Services"
        subtitle="Penetration testing, VAPT compliance audits, OWASP/OSINT analysis, and hardened cloud and application engineering."
        actionTo="/contact"
        actionLabel="Scope an Engagement"
      />

      <section className="dss-vault-panel" aria-label="Services catalog">
        <div className="dss-panel-inner">
          <div className="border-b border-white/20 pb-8">
            <Tabs value={cat} onValueChange={(v) => setCat(v as "All" | ServiceItem["category"])}>
              <TabsList>
                <TabsTrigger value="All">All Services ({SERVICES.length})</TabsTrigger>
                <TabsTrigger value="Cyber Security">Cyber Security</TabsTrigger>
                <TabsTrigger value="Development">Development</TabsTrigger>
                <TabsTrigger value="Consulting">Consulting &amp; Cloud</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((srv, idx) => (
              <article key={srv.id} className="dss-notched-card">
                <div>
                  <div className="flex items-center justify-between pr-4">
                    <span className="dss-card-tab font-mono tabular-nums">
                      /{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-xs font-semibold text-terminal-teal tabular-nums">
                      {formatINR(srv.price)}
                    </span>
                  </div>

                  <div className="mt-4 px-5">
                    <div className="aspect-[16/10] overflow-hidden bg-canvas">
                      <img
                        src={srv.image}
                        alt={srv.title}
                        fetchPriority={idx === 0 ? "high" : undefined}
                        className="size-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="px-6 pt-5">
                    <Badge variant={srv.category === "Cyber Security" ? "signal" : "teal"}>
                      {srv.category}
                    </Badge>
                    <h2 className="mt-3 font-display text-xl font-semibold text-ink">{srv.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{srv.summary}</p>

                    <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4">
                      {srv.deliverables.map((d) => (
                        <li key={d} className="flex items-center gap-2 text-xs text-ink-muted">
                          <Check size={13} className="shrink-0 text-terminal-teal" aria-hidden="true" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 border-t border-hairline px-6 py-4">
                  <Button
                    className="w-full justify-between"
                    onClick={() =>
                      addItem({
                        id: srv.id,
                        name: srv.title,
                        price: srv.price,
                        type: "Service",
                        cyberDiscountExcluded: srv.cyberDiscountExcluded,
                      })
                    }
                  >
                    <span>Add Service to Cart</span>
                    <ArrowRight size={14} aria-hidden="true" />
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
