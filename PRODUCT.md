# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript + Tailwind CSS (compiling to static `dist/` for Apache `public_html` hosting alongside existing PHP endpoints in `api/` and Firebase Auth/Firestore). Note: legacy site files (`index.html`, `style.css`, `script.js`, `website/`) remain intact until the phased upgrade begins.

## Users

- **Learners & Career Switchers:** Students and early-career technologists enrolling in Cyber Security, Ethical Hacking, Full-Stack Development, AI/ML, Data Science, Java, Mobile App, and UI/UX training programs and structured 4–24 week internships.
- **Enterprise & SMB Clients:** Organizations seeking Cyber Security Services (Penetration Testing, VAPT, OWASP/OSINT, Web Security Testing, Vulnerability Scanning) and Engineering/Cloud/AI consulting services.
- **Staff & Instructors:** Registered instructors and administrators managing cohorts, assignments, enrollments, and student progress across `instructor-dashboard` and `admin-dashboard`.

## Product Purpose

Dark Space Security (`darkspacesecurity.com`) delivers practical cybersecurity, AI, and software engineering training, hands-on internships with live projects, and enterprise security assessment services from a unified web platform—handling program discovery, curriculum roadmaps, bundle checkout, and role-based learning dashboards.

## Positioning

Combines industry-aligned cybersecurity and software training with real offensive/defensive security consulting (VAPT, penetration testing, OWASP/OSINT) under one unified dark-ops technical brand (`Secure. Learn. Upgrade.`).

## Operating Context

- **Public Marketing & Conversion Surface:** Home showcase, course catalog & interactive skill roadmaps (`-map` routes), internship duration/track pages, security & engineering service pages, team/who-we-are/blog/legal resources, and contact inquiry flow.
- **Commerce & Auth Flow:** Cart + bundle discount calculator, Firebase Auth (`login`/`signup`), and Razorpay order creation & HMAC verification via PHP (`api/create-order.php`, `api/verify-payment.php`).
- **Role Dashboards:** Student dashboard (`dashboard`), instructor console (`instructor-dashboard`), and admin panel (`admin-dashboard`) backed by Firebase Firestore & Storage rules.

## Capabilities and Constraints

- **Hosting Constraint:** Production deploys to Apache shared hosting (`public_html`) using `.htaccess` clean URL rewrites and PHP 8+ for `api/*.php`; no Node runtime is assumed in production.
- **Legacy SEO URLs:** `.htaccess` redirects legacy paths (`/Cyber-Security`, `/Ethical-Hacking`, `/Full-Stack-Development`, `/Mobile-App-Development`, `/Privacy-Policy`, `/Terms-Conditions`, `/Who-We-Are`, `/Contact-Us`) that must continue resolving cleanly after upgrade.
- **Checkout Exclusion Rule (Confirmed in `website/payment.js`):** Promotional campaign discounts exclude Cybersecurity domain programs/services (`Cyber Security`, `Ethical Hacking`, `Web Hacking`, `Penetration Testing`, `VAPT Services`, `OWASP & OSINT`, `Web Security Testing`, `Vulnerability Assessment & Scanning`).
- **Security Hardening Required During Upgrade:** `api/verify-payment.php` and `api/create-order.php` currently expose debug hints, wildcard CORS (`*`), and disabled SSL verification (`CURLOPT_SSL_VERIFYHOST/PEER = 0`) and write raw logs into `api/logs/`; these must be hardened before production launch.
- **Unverified Legacy Claims (Needs Owner Confirmation):** Incumbent HTML metadata references "50,000+ graduates" and copyright year "2024"; verify current metrics and legal dates with the owner before publishing upgraded pages rather than assuming or inventing numbers.

## Brand Commitments

- **Brand Name:** Dark Space Security (`DarkSpaceSecurity`)
- **Tagline:** `Secure. Learn. Upgrade.`
- **Voice:** Direct, technical, authoritative, and execution-focused—avoiding generic SaaS hype or hollow buzzwords.
- **Existing Brand Assets (`images/`):** `logo.png`, `white-logo.png`, `favicon.png`, `DSS.png`, `DSS2.png`, `certificate-preview.jpg`, and domain-specific hero/intro photography across `images/`.

## Evidence on Hand

- `index.html`, `style.css`, `script.js`: Current marketing landing page, KPRVERSE splash loader, particle/Vanta background, and Threat Intelligence Globe (`website/kaspersky-map.js`).
- `website/`: Multi-page catalog (`courses/`, `services/`, `internships/`, `resources/`, `about/`) plus `auth.js`, `cart.js`, `offers.js`, `payment.js`, `database.js`, `firebase-config.js`, `firestore.rules`, `storage.rules`, and three role dashboards.
- `api/create-order.php`, `api/verify-payment.php`: Live Razorpay PHP backend contract.
- `.htaccess`, `robots.txt`, `sitemap.xml`: Apache routing and SEO configuration.

## Product Principles

1. **Preserve all real functionality and wiring:** Upgrades must never drop existing course/service/internship pages, roadmap tracks, Firebase auth/dashboard workflows, or Razorpay checkout exclusion rules.
2. **Telemetry and craft over decorative noise:** Visual effects (such as the Threat Intelligence Globe and terminal/roadmap visualizations) must reinforce real cyber-training substance with clean contrast and legible hierarchy.
3. **Host-compatible static builds:** Every frontend upgrade compiles cleanly to static assets (`dist/`) alongside `api/*.php` and `.htaccess`.
4. **Security-first engineering:** Practice real security in the site itself—remove client-side anti-UX blockers (disabled right-click/F12/text selection), enforce WCAG AA contrast, and harden payment endpoints.

## Accessibility & Inclusion

- Target WCAG 2.1 AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text) across all dark surfaces and crimson CTAs.
- Full keyboard navigation with visible `:focus-visible` outlines and `prefers-reduced-motion` support across all animated components.
- Never block text selection, right-click context menus, or browser DevTools shortcuts.
