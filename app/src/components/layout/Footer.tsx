import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { COMPANY_INFO } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="dss-vault-panel border-0">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <img
                src="/images/white-logo.png"
                alt="Dark Space Security"
                className="h-7 w-auto"
              />
              <span>
                DarkSpace<span className="text-signal-red">Security</span>
              </span>
            </Link>
            <p className="text-sm text-ink-muted">
              Practical cybersecurity training, engineering internships, and security assessment services.
            </p>
            <p className="inline-flex items-center gap-2 text-xs text-ink-subtle">
              <MapPin size={14} className="text-signal-red" aria-hidden="true" />
              {COMPANY_INFO.location}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Programs</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link to="/courses" className="hover:text-ink">All Courses</Link></li>
              <li><Link to="/courses/cyber-security" className="hover:text-ink">Cyber Security</Link></li>
              <li><Link to="/courses/ethical-hacking" className="hover:text-ink">Ethical Hacking</Link></li>
              <li><Link to="/internships" className="hover:text-ink">Internships (4–24 Weeks)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link to="/services" className="hover:text-ink">Security & IT Services</Link></li>
              <li><Link to="/resources/who-we-are" className="hover:text-ink">Who We Are</Link></li>
              <li><Link to="/resources/team" className="hover:text-ink">Our Team</Link></li>
              <li><Link to="/resources/privacy-policy" className="hover:text-ink">Privacy Policy</Link></li>
              <li><Link to="/resources/terms-conditions" className="hover:text-ink">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-ink-muted">
              <li>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="inline-flex items-center gap-2 hover:text-ink"
                >
                  <Mail size={14} className="shrink-0 text-signal-red" aria-hidden="true" />
                  <span className="truncate">{COMPANY_INFO.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${COMPANY_INFO.phonePrimary}`}
                  className="inline-flex items-center gap-2 font-mono tabular-nums hover:text-ink"
                >
                  <Phone size={14} className="shrink-0 text-signal-red" aria-hidden="true" />
                  {COMPANY_INFO.phonePrimary}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-terminal-teal hover:underline"
                >
                  <MessageSquare size={14} aria-hidden="true" />
                  WhatsApp Operations
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <p>{COMPANY_INFO.brand} &copy; {new Date().getFullYear()}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a
              href={COMPANY_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink"
            >
              LinkedIn
            </a>
            <a
              href={COMPANY_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
