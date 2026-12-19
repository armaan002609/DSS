import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { NightwardArchitecture } from "@/components/home/NightwardArchitecture";
import { ThreatGlobe3D } from "@/components/3d/ThreatGlobe3D";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Marquee } from "@/components/ui/marquee";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Terminal, TerminalLine, TypingCommand } from "@/components/ui/terminal";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { COMPANY_INFO, COURSES, INTERNSHIP_TRACKS } from "@/data/catalog";
import { cn, formatINR } from "@/lib/utils";

const DURATION_TRACKS = INTERNSHIP_TRACKS.filter((t) => typeof t.weeks === "number");

const FEATURED_SLUGS = ["cyber-security", "full-stack-development", "artificial-intelligence"];

const FEATURED_COURSES = FEATURED_SLUGS.map((slug) => COURSES.find((c) => c.slug === slug)).filter(
  (c): c is (typeof COURSES)[number] => Boolean(c)
);

const SECONDARY_COURSES = COURSES.filter((c) => !FEATURED_SLUGS.includes(c.slug));

const CORE_DISCIPLINES = [
  {
    title: "Threat Prevention & Hardening",
    desc: "Identify and eliminate high-severity exploit paths across web applications, APIs, and internal networks.",
  },
  {
    title: "Applied Cryptography",
    desc: "Design secure session lifecycles, HMAC signature verification, TLS hygiene, and zero-trust storage.",
  },
  {
    title: "Digital Forensics & SOC Triage",
    desc: "Investigate packet captures, auth anomalies, and lateral movement with repeatable Blue Team playbooks.",
  },
  {
    title: "Practitioner-Mentored Cohorts",
    desc: "Small interactive batches pairing live instructor walkthroughs with real project artifacts and technical review.",
  },
];

export function HomePage() {
  const { addItem } = useCart();
  const toast = useToast();
  const [selectedWeeks, setSelectedWeeks] = useState(DURATION_TRACKS[2]?.weeks || 12);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const activeTrack =
    DURATION_TRACKS.find((t) => t.weeks === selectedWeeks) || DURATION_TRACKS[0];

  const handleInquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    const msg = encodeURIComponent(
      `Hello Dark Space Security, callback request from ${contactName.trim()} (${contactPhone.trim()}).`
    );
    window.open(`${COMPANY_INFO.whatsappUrl}?text=${msg}`, "_blank", "noopener,noreferrer");
    setContactName("");
    setContactPhone("");
  };

  return (
    <div>
      <NightwardArchitecture />

      {/* 4. INTERACTIVE 3D THREAT GLOBE */}
      <ThreatGlobe3D />

      {/* 5. SIGNATURE TRAINING TRACKS SHOWCASE (Fits cleanly inside 1 viewport) */}
      <section aria-labelledby="courses-heading" className="dss-vault-panel lg:flex lg:min-h-[calc(100dvh-30px)] lg:flex-col lg:justify-center">
        <div className="dss-panel-inner w-full">
          <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-5 sm:flex-row sm:items-end">
            <div>
              <h2
                id="courses-heading"
                className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl"
              >
                Signature Training Tracks
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
                Practical 4 to 24 week cohorts with security labs, engineering reviews, and portfolio builds.
              </p>
            </div>
            <Link
              to="/courses"
              className="inline-flex shrink-0 items-center gap-3 text-sm font-medium text-ink transition-colors hover:text-signal-red sm:text-base"
            >
              <span className="nw-circle size-7 bg-ink text-canvas" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              <span>View all {COURSES.length} courses</span>
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {FEATURED_COURSES.map((course, idx) => (
              <article key={course.id} className="dss-notched-card">
                <div>
                  <div className="flex items-center justify-between pr-4">
                    <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                    <span className="font-mono text-xs font-semibold text-terminal-teal tabular-nums">
                      From {formatINR(course.tiers[0].price)}
                    </span>
                  </div>

                  <Link to={`/courses/${course.slug}`} className="mt-3 block px-5">
                    <div className="aspect-[16/9] overflow-hidden bg-canvas">
                      <img
                        src={course.image}
                        alt={course.title}
                        fetchPriority={idx === 0 ? "high" : undefined}
                        className="size-full object-cover"
                      />
                    </div>
                  </Link>

                  <div className="px-5 pt-4">
                    <Badge variant={course.domain === "cyber" ? "signal" : "teal"}>
                      {course.domain === "cyber"
                        ? "Cyber Security"
                        : course.domain === "software"
                          ? "Engineering"
                          : "Data & AI"}
                    </Badge>
                    <Link to={`/courses/${course.slug}`}>
                      <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink transition-colors hover:text-signal-red">
                        {course.title}
                      </h3>
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                      {course.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline px-5 py-3.5">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-terminal-teal hover:underline"
                  >
                    <span className="nw-circle size-5 bg-terminal-teal text-canvas" aria-hidden="true">
                      <ArrowRight size={11} />
                    </span>
                    <span>Syllabus &amp; Roadmap</span>
                  </Link>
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
                    Enroll
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-7 border-t border-white/15 pt-5">
            <Marquee pauseOnHover repeat={2}>
              {SECONDARY_COURSES.map((course) => (
                <Link
                  key={course.id}
                  to={`/courses/${course.slug}`}
                  className="group flex w-68 shrink-0 items-center gap-3.5 border-l border-white/20 pl-4 transition-colors hover:border-signal-red"
                >
                  <img
                    src={course.image}
                    alt={course.title}
                    loading="lazy"
                    className="size-12 shrink-0 object-cover"
                  />
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-sm font-semibold text-ink group-hover:text-signal-red">
                      {course.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-terminal-teal tabular-nums">
                      From <span className="font-mono">{formatINR(course.tiers[0].price)}</span>
                    </p>
                  </div>
                </Link>
              ))}
            </Marquee>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE INTERNSHIP TIMELINE SELECTOR */}
      <section aria-labelledby="internships-heading" className="dss-vault-panel lg:flex lg:min-h-[calc(100dvh-30px)] lg:flex-col lg:justify-center">
        <div className="dss-panel-inner w-full">
          <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2
                id="internships-heading"
                className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl"
              >
                Internships Built Around Real Labs
              </h2>
              <p className="mt-2 text-sm text-ink-muted sm:text-base">
                Select a duration to inspect milestones, deliverables, and cohort pricing across Cyber Security, Full-Stack, and AI/ML.
              </p>
            </div>
            <Link
              to="/internships"
              className="inline-flex shrink-0 items-center gap-3 text-sm font-medium text-ink transition-colors hover:text-signal-red sm:text-base"
            >
              <span className="nw-circle size-7 bg-ink text-canvas" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              <span>Compare all tracks</span>
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-2 lg:col-span-5">
              {DURATION_TRACKS.map((track) => {
                const selected = track.weeks === activeTrack.weeks;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedWeeks(track.weeks!)}
                    className={cn(
                      "relative flex items-center justify-between border-l-2 border-l-hairline px-5 py-3.5 text-left transition-colors duration-150 cursor-pointer",
                      selected
                        ? "bg-surface-elevated text-ink"
                        : "bg-transparent text-ink-muted hover:bg-surface/60 hover:text-ink"
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="active-track-bar"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-y-0 -left-[2px] w-[2px] bg-signal-red"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <span className="text-xs font-medium text-signal-red">
                        <span className="font-mono">{track.weeks}</span> Weeks
                      </span>
                      <p className="mt-0.5 font-display text-base font-semibold sm:text-lg">
                        {track.title}
                      </p>
                    </div>
                    <span className="font-mono text-base font-semibold tabular-nums">
                      {formatINR(track.price)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between border-l border-white/15 pl-0 pt-4 lg:col-span-7 lg:pl-10 lg:pt-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTrack.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
                    <div>
                      <span className="text-xs font-medium text-terminal-teal">
                        <span className="font-mono">{activeTrack.weeks}</span> Weeks Program
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
                        {activeTrack.title}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-ink-subtle">Cohort Fee (excl. GST)</span>
                      <p className="font-mono text-2xl font-bold text-ink tabular-nums sm:text-3xl">
                        {formatINR(activeTrack.price)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                    {activeTrack.summary}
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {activeTrack.focus.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-ink">
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-terminal-teal"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-hairline pt-5">
                <Button
                  size="lg"
                  onClick={() =>
                    addItem({
                      id: activeTrack.id,
                      name: activeTrack.title,
                      price: activeTrack.price,
                      type: "Internship",
                      cyberDiscountExcluded: false,
                    })
                  }
                >
                  Enroll in {activeTrack.weeks} Weeks Track
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to={`/internships/${activeTrack.slug}`}>View Details</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LAB WORKBENCH & DISCIPLINE PILLARS */}
      <section aria-labelledby="labs-heading" className="dss-vault-panel lg:flex lg:min-h-[calc(100dvh-30px)] lg:flex-col lg:justify-center">
        <div className="dss-panel-inner grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <h2
                id="labs-heading"
                className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl"
              >
                Built Like Real Operations
              </h2>
              <p className="mt-2 text-sm text-ink-muted sm:text-base">
                Every cohort stresses verifiable execution across security assessment, engineering hygiene, and incident response.
              </p>
            </div>

            <div className="divide-y divide-hairline border-y border-white/20">
              {CORE_DISCIPLINES.map((item) => (
                <div key={item.title} className="py-3.5">
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Tabs defaultValue="recon" className="w-full">
              <TabsList>
                <TabsTrigger value="recon">Recon &amp; Nmap</TabsTrigger>
                <TabsTrigger value="owasp">OWASP Verification</TabsTrigger>
                <TabsTrigger value="soc">SOC Triage</TabsTrigger>
              </TabsList>

              <TabsContent value="recon">
                <Terminal title="dss-kali — network-recon">
                  <TerminalLine>
                    <span className="text-signal-red">$</span>{" "}
                    <TypingCommand command="nmap -sC -sV -Pn --top-ports 1000 target.lab.internal" />
                  </TerminalLine>
                  <TerminalLine className="text-ink-subtle">
                    PORT      STATE SERVICE  VERSION
                  </TerminalLine>
                  <TerminalLine className="text-terminal-teal">
                    22/tcp    open  ssh      OpenSSH 9.6p1 Ubuntu
                  </TerminalLine>
                  <TerminalLine className="text-terminal-teal">
                    443/tcp   open  ssl/http nginx 1.26.0 (TLSv1.3)
                  </TerminalLine>
                  <TerminalLine className="text-warning">
                    8080/tcp  open  http-proxy Exposed staging API
                  </TerminalLine>
                  <TerminalLine className="text-ink-muted">
                    [note] Document findings &amp; CVSS vectors in VAPT report template.
                  </TerminalLine>
                </Terminal>
              </TabsContent>

              <TabsContent value="owasp">
                <Terminal title="dss-audit — owasp-asvs">
                  <TerminalLine>
                    <span className="text-signal-red">$</span>{" "}
                    <TypingCommand command="dss-verify --suite owasp-api-top10 --target /api/v1/orders" />
                  </TerminalLine>
                  <TerminalLine className="text-success">
                    [PASS] API1:2023 Object-level authorization enforced
                  </TerminalLine>
                  <TerminalLine className="text-success">
                    [PASS] HMAC-SHA256 signature verification matched
                  </TerminalLine>
                  <TerminalLine className="text-signal-red">
                    [WARN] Wildcard CORS policy flagged on staging endpoint
                  </TerminalLine>
                  <TerminalLine className="text-ink-muted">
                    Remediation diff generated for Apache &amp; PHP gateway.
                  </TerminalLine>
                </Terminal>
              </TabsContent>

              <TabsContent value="soc">
                <Terminal title="dss-soc — alert-triage">
                  <TerminalLine>
                    <span className="text-signal-red">$</span>{" "}
                    <TypingCommand command="siem-query --rule brute-force --window 15m" />
                  </TerminalLine>
                  <TerminalLine className="text-warning">
                    [ALERT] 412 failed SSH auth events -&gt; host bastion-02
                  </TerminalLine>
                  <TerminalLine className="text-terminal-teal">
                    [ACTION] Rate limit rule applied + source ASN quarantined
                  </TerminalLine>
                  <TerminalLine className="text-ink-muted">
                    Incident timeline exported for Blue Team review.
                  </TerminalLine>
                </Terminal>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* 8. ADVISORY & MOHALI OPERATIONS */}
      <section aria-labelledby="inquiry-heading" id="advisors" className="dss-vault-panel">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="px-6 py-12 sm:px-12 lg:col-span-6 lg:py-16 lg:pl-16">
            <h2
              id="inquiry-heading"
              className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl"
            >
              Speak With Our Advisors
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              Request upcoming cohort schedules, internship placement guidance, or a VAPT security scoping call.
            </p>

            <form onSubmit={handleInquiry} className="mt-7 max-w-md space-y-4">
              <div>
                <label htmlFor="home-name" className="mb-1.5 block text-xs font-medium text-ink-muted">
                  Full Name
                </label>
                <Input
                  id="home-name"
                  type="text"
                  placeholder="Enter your name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="home-phone" className="mb-1.5 block text-xs font-medium text-ink-muted">
                  Phone Number
                </label>
                <Input
                  id="home-phone"
                  type="tel"
                  placeholder="+91 98000 00000"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" size="lg">
                Request Callback
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-2 text-xs text-ink-subtle">
              <MapPin size={14} className="text-signal-red" aria-hidden="true" />
              <span>{COMPANY_INFO.brand} · {COMPANY_INFO.location}</span>
            </div>
          </div>

          <div className="relative min-h-[260px] lg:col-span-6">
            <img
              src="/images/hacked.jpg"
              alt="Dark Space Security laboratory infrastructure"
              loading="lazy"
              className="size-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-canvas via-canvas/35 to-transparent"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
