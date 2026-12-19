import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/context/CartContext";
import { COURSES, type CourseDomain } from "@/data/catalog";
import { formatINR } from "@/lib/utils";

export function CoursesPage() {
  const { addItem } = useCart();
  const [domain, setDomain] = useState<"all" | CourseDomain>("all");
  const [query, setQuery] = useState("");

  const filtered = COURSES.filter((course) => {
    const matchesDomain = domain === "all" || course.domain === domain;
    const matchesQuery =
      !query.trim() ||
      course.title.toLowerCase().includes(query.toLowerCase()) ||
      course.summary.toLowerCase().includes(query.toLowerCase());
    return matchesDomain && matchesQuery;
  });

  return (
    <div>
      <SubpageHero
        title="Training"
        highlight="Tracks"
        subtitle="Structured 4 to 24 week programs across offensive/defensive security, full-stack systems, and applied AI."
        actionTo="/internships"
        actionLabel="Compare Internships"
      />

      <section className="dss-vault-panel" aria-label="Course catalog">
        <div className="dss-panel-inner">
          <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-8 sm:flex-row sm:items-center">
            <Tabs value={domain} onValueChange={(v) => setDomain(v as "all" | CourseDomain)}>
              <TabsList>
                <TabsTrigger value="all">All ({COURSES.length})</TabsTrigger>
                <TabsTrigger value="cyber">Cyber Security</TabsTrigger>
                <TabsTrigger value="software">Software &amp; UI/UX</TabsTrigger>
                <TabsTrigger value="data-ai">Data &amp; AI</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Filter courses..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
                aria-label="Filter courses"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10 border-t border-hairline py-12 text-center">
              <p className="text-sm text-ink-muted">No courses matched "{query}".</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setQuery("");
                  setDomain("all");
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((course, idx) => (
                <article key={course.id} className="dss-notched-card">
                  <div>
                    <div className="flex items-center justify-between pr-4">
                      <span className="dss-card-tab font-mono tabular-nums">
                        /{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-xs font-semibold text-terminal-teal tabular-nums">
                        From {formatINR(course.tiers[0].price)}
                      </span>
                    </div>

                    <Link to={`/courses/${course.slug}`} className="mt-4 block px-5">
                      <div className="aspect-[16/10] overflow-hidden bg-canvas">
                        <img
                          src={course.image}
                          alt={course.title}
                          fetchPriority={idx === 0 ? "high" : undefined}
                          className="size-full object-cover"
                        />
                      </div>
                    </Link>

                    <div className="px-6 pt-5">
                      <Badge variant={course.domain === "cyber" ? "signal" : "teal"}>
                        {course.domain === "cyber"
                          ? "Cyber Security"
                          : course.domain === "software"
                            ? "Engineering"
                            : "Data & AI"}
                      </Badge>
                      <Link to={`/courses/${course.slug}`}>
                        <h2 className="mt-3 font-display text-xl font-semibold text-ink transition-colors hover:text-signal-red">
                          {course.title}
                        </h2>
                      </Link>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{course.summary}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2.5 border-t border-hairline px-6 py-4">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/courses/${course.slug}`}>
                        Syllabus
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        addItem({
                          id: `${course.id}_4w`,
                          name: `${course.title} (4 Weeks)`,
                          price: course.tiers[0].price,
                          type: "Program",
                          cyberDiscountExcluded: course.cyberDiscountExcluded,
                        })
                      }
                    >
                      Add to Cart
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
