import { useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { COURSES } from "@/data/catalog";
import { cn, formatINR } from "@/lib/utils";

export function CourseDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const course = COURSES.find((c) => c.slug === slug) || COURSES[0];
  const [selectedWeeks, setSelectedWeeks] = useState(course.tiers[0].weeks);

  const activeTier = course.tiers.find((t) => t.weeks === selectedWeeks) || course.tiers[0];

  return (
    <div>
      <SubpageHero
        title={course.title}
        subtitle={course.summary}
        backTo="/courses"
        backLabel="Back to all courses"
      >
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge variant="signal">{course.domain}</Badge>
          {course.cyberDiscountExcluded && (
            <Badge className="border-hairline-strong bg-canvas text-ink">
              Standard Cyber Track Pricing
            </Badge>
          )}
        </div>
      </SubpageHero>

      <section className="dss-vault-panel" aria-label="Course enrollment">
        <div className="dss-panel-inner grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <ul className="space-y-2.5 border-b border-white/20 pb-6">
              {course.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 text-sm text-ink-muted">
                  <CheckCircle2 size={16} className="shrink-0 text-terminal-teal" aria-hidden="true" />
                  {h}
                </li>
              ))}
            </ul>

            <div>
              <p className="text-xs font-medium text-ink-subtle">Select Duration Tier</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {course.tiers.map((tier) => (
                  <button
                    key={tier.weeks}
                    type="button"
                    onClick={() => setSelectedWeeks(tier.weeks)}
                    className={cn(
                      "border p-3.5 text-left transition-[border-color,background-color] duration-150 cursor-pointer",
                      tier.weeks === activeTier.weeks
                        ? "border-signal-red bg-surface-elevated"
                        : "border-hairline bg-surface hover:border-hairline-strong"
                    )}
                  >
                    <div className="text-xs text-ink-subtle">
                      <span className="font-mono">{tier.weeks}</span> Weeks
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatINR(tier.price)}
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
                <div>
                  <span className="text-xs text-ink-subtle">Selected fee (excl. 18% GST)</span>
                  <p className="font-mono text-3xl font-bold text-ink tabular-nums">
                    {formatINR(activeTier.price)}
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={() =>
                    addItem({
                      id: `${course.id}_${activeTier.weeks}w`,
                      name: `${course.title} (${activeTier.weeks} Weeks)`,
                      price: activeTier.price,
                      type: "Program",
                      cyberDiscountExcluded: course.cyberDiscountExcluded,
                    })
                  }
                >
                  Enroll Now
                </Button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden border border-hairline bg-surface p-6 lg:col-span-5">
            <img
              src={course.image}
              alt={course.title}
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="roadmap-heading" className="dss-vault-panel">
        <div className="dss-panel-inner">
          <div className="border-b border-white/20 pb-8">
            <h2 id="roadmap-heading" className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl">
              Curriculum Roadmap
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Structured progression from core foundations through live assessment and delivery.
            </p>
          </div>

          <div className="divide-y divide-hairline border-b border-hairline">
            {course.roadmap.map((step, index) => (
              <div
                key={step.title}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-surface font-mono text-xs font-semibold text-signal-red tabular-nums">
                    {index + 1}
                  </span>
                  <div>
                    <span className="font-mono text-xs text-terminal-teal">{step.phase}</span>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{step.summary}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:justify-end">
                  {step.tools.map((tool) => (
                    <Badge key={tool} variant="outline" className="font-mono">
                      {tool}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <h3 className="font-display text-xl font-semibold text-ink">Program FAQ</h3>
            <Accordion type="single" collapsible className="mt-3">
              <AccordionItem value="faq-1">
                <AccordionTrigger>Are labs and tool workflows included?</AccordionTrigger>
                <AccordionContent>
                  Yes. Every track pairs instructor sessions with practical exercises, tool configurations, and mentor-reviewed deliverables.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="faq-2">
                <AccordionTrigger>How is GST applied at checkout?</AccordionTrigger>
                <AccordionContent>
                  Standard 18% GST is calculated transparently in your cart and checkout breakdown before Razorpay order creation.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="faq-3">
                <AccordionTrigger>Can I upgrade from 4 weeks to a longer track?</AccordionTrigger>
                <AccordionContent>
                  Yes, enrolled learners can coordinate with their assigned instructor or support team to extend duration tracks.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>
    </div>
  );
}
