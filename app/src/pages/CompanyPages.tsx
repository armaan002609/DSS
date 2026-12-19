import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Shield, Target, Users } from "lucide-react";
import { SubpageHero } from "@/components/layout/PageHeroFrame";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COMPANY_INFO, TEAM_MEMBERS } from "@/data/catalog";

export function AboutPage() {
  return (
    <div>
      <SubpageHero
        title="Securing Systems."
        highlight="Training Teams."
        subtitle="Dark Space Security pairs hands-on cybersecurity, AI, and full-stack cohorts with real enterprise security audits."
        actionTo="/resources/team"
        actionLabel="Meet Our Team"
      />

      <section className="dss-vault-panel" aria-label="Operating principles">
        <div className="dss-panel-inner">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              { icon: Shield, title: "Security First", desc: "Defensive rigor and offensive testing practices built into every project." },
              { icon: Users, title: "Practitioner Mentors", desc: "Guided cohorts led by Red/Blue team engineers and application developers." },
              { icon: Target, title: "Outcome Driven", desc: "Real lab tasks, VAPT documentation, and deployment workflows." },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <article key={card.title} className="dss-notched-card">
                  <div className="flex items-center justify-between pr-5">
                    <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                    <Icon size={18} className="text-terminal-teal" aria-hidden="true" />
                  </div>
                  <div className="p-6">
                    <h2 className="font-display text-xl font-semibold text-ink">{card.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{card.desc}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-14 border-t border-white/20 pt-10">
            <h2 className="font-display text-2xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
              Execution Workflow
            </h2>
            <div className="mt-8 grid grid-cols-1 divide-y divide-hairline border-y border-white/20 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
              {[
                { num: "/01", title: "Requirements", desc: "Define asset scope, compliance targets, or learning baseline." },
                { num: "/02", title: "Architecture & Plan", desc: "Select test vectors, milestones, and remediation timelines." },
                { num: "/03", title: "Execution & Labs", desc: "Run manual/automated testing or build live project deliverables." },
                { num: "/04", title: "Verification & Support", desc: "Deliver verified fixes, retests, and ongoing guidance." },
              ].map((step) => (
                <div key={step.num} className="p-6">
                  <span className="font-mono text-sm font-semibold text-signal-red tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TeamPage() {
  return (
    <div>
      <SubpageHero
        title="Leadership &"
        highlight="Practitioners"
        subtitle="Cybersecurity specialists, engineers, and mentors driving Dark Space Security cohorts and audits."
        actionTo="/contact"
        actionLabel="Contact Operations"
      />

      <section className="dss-vault-panel" aria-label="Team directory">
        <div className="dss-panel-inner">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member, idx) => (
              <article key={member.name} className="dss-notched-card">
                <div className="flex items-center justify-between pr-4">
                  <span className="dss-card-tab font-mono tabular-nums">/0{idx + 1}</span>
                  <span className="font-display text-xs font-bold text-ink-subtle">
                    {member.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="font-display text-lg font-semibold text-ink">{member.name}</h2>
                  <p className="mt-0.5 text-xs font-medium text-terminal-teal">{member.role}</p>
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    const mailBody = encodeURIComponent(`From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`);
    window.open(
      `mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent("Dark Space Security Inquiry")}&body=${mailBody}`,
      "_blank",
      "noopener,noreferrer"
    );
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div>
      <SubpageHero
        title="Get in"
        highlight="Touch"
        subtitle="Reach out for upcoming training cohorts, internship placements, or enterprise VAPT scoping calls."
        actionTo="/courses"
        actionLabel="Browse Courses"
      />

      <section className="dss-vault-panel" aria-label="Contact details and inquiry form">
        <div className="dss-panel-inner grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <h2 className="font-display text-2xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
              Direct Channels
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Speak directly with our admissions or VAPT operations specialists in Mohali.
            </p>

            <div className="space-y-5 border-y border-white/20 py-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 shrink-0 text-signal-red" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-subtle">Email</p>
                  <a href={`mailto:${COMPANY_INFO.email}`} className="break-all font-medium text-ink hover:underline">
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-signal-red" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-subtle">Operations &amp; Admissions</p>
                  <p className="font-mono text-ink tabular-nums">{COMPANY_INFO.phonePrimary}</p>
                  <p className="font-mono text-ink-muted tabular-nums">{COMPANY_INFO.phoneOps}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-signal-red" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-subtle">Location</p>
                  <p className="text-ink">{COMPANY_INFO.location}</p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 border-t border-white/20 pt-8 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0"
          >
            <h2 className="font-display text-2xl font-medium text-ink">Send a Message</h2>
            <div>
              <label htmlFor="c-name" className="mb-1.5 block text-xs font-medium text-ink-muted">
                Name
              </label>
              <Input
                id="c-name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="c-email" className="mb-1.5 block text-xs font-medium text-ink-muted">
                Email
              </label>
              <Input
                id="c-email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="c-msg" className="mb-1.5 block text-xs font-medium text-ink-muted">
                Message
              </label>
              <textarea
                id="c-msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what program or security audit you need..."
                required
                className="w-full rounded-sm border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle outline-none focus-visible:border-signal-red focus-visible:ring-2 focus-visible:ring-signal-red/40"
              />
            </div>
            <Button type="submit" size="lg">
              Send Inquiry
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}

export function LegalPage({ type }: { type: "privacy" | "terms" | "ambassador" | "blogs" }) {
  const copy = {
    privacy: {
      title: "Privacy",
      highlight: "Policy",
      body: [
        "Dark Space Security collects only the contact, enrollment, and billing metadata necessary to deliver courses, internship cohorts, certificates, and contracted VAPT security assessments.",
        "Payment orders and HMAC signature verification are processed through Razorpay and our PHP verification gateway. Sensitive credentials are never exposed in client bundles.",
      ],
    },
    terms: {
      title: "Terms &",
      highlight: "Conditions",
      body: [
        "Course enrollments, internship seats, and authorized security testing engagements are bound by scope agreements and applicable Indian jurisdiction.",
        "Offensive security techniques and VAPT tools taught in Dark Space Security labs must only be exercised inside authorized lab environments or under signed client rules of engagement.",
      ],
    },
    ambassador: {
      title: "Campus",
      highlight: "Ambassador",
      body: [
        "Represent Dark Space Security on your university campus by organizing cybersecurity awareness workshops, coding meetups, and CTF study groups.",
        "Reach out via the Contact page with your institution details and student leadership background to apply for upcoming cohorts.",
      ],
    },
    blogs: {
      title: "Security",
      highlight: "Notes",
      body: [
        "Technical briefings covering OWASP Top 10 remediation patterns, SOC detection playbooks, and modern secure full-stack engineering are published for enrolled learners and enterprise partners.",
      ],
    },
  }[type];

  return (
    <div>
      <SubpageHero
        title={copy.title}
        highlight={copy.highlight}
        subtitle="Policy, governance, and community briefings from Dark Space Security."
        actionTo="/contact"
        actionLabel="Questions? Contact Us"
      />
      <section className="dss-vault-panel">
        <article className="dss-panel-inner max-w-4xl space-y-5 text-base leading-relaxed text-ink-muted">
          {copy.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </article>
      </section>
    </div>
  );
}
