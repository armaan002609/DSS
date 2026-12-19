# Dark Space Security — Website Upgrade Plan

Target Stack: **Vite + React + TypeScript + Tailwind CSS v4** (static `dist/` build deployed to Apache `public_html` alongside hardened `api/*.php` and Firebase Auth/Firestore).

---

## 1. Current Site Audit & Inventory

### Existing Frontend & Routes
- **Home (`index.html`, `style.css`, `script.js`, `website/kaspersky-map.js`):**
  - KPRVERSE splash screen, `<canvas id="space-bg">` + `#vanta-bg`, hero (`Secure. Learn. Upgrade.`), interactive Threat Intelligence Globe (`globe.gl`), Cyber Security rationale section, DSS Internship bento grid, Courses grid, and Contact form.
- **Shared Chrome (`website/navbar.js`, `website/footer.js`):**
  - `document.write()`-injected navbar with mega-dropdowns (Services, Internships, Courses, Resources), Cart drawer (`website/cart.js`), Offers badge/modal (`website/offers.js`, `website/offers.css`), and floating WhatsApp CTA.
- **Catalog & Detail Pages (`website/`):**
  - **13 Courses + 13 Roadmap Pages (`website/courses/`):** AI, Cyber Security, Data Analyst, Data Science, Ethical Hacking, Full-Stack Development, Generative AI, Java Development, Mobile App Dev, Python AI/DL, Python AI/ML, UI/UX Design, Web Hacking (each with `<slug>.html` and `<slug>-map.html`).
  - **16 Services (`website/services/`):** Academic Writing, AI Services, Cloud, DevOps, Digital Marketing, Digital Security, Hosting, IT Consulting, Mobile App Dev, OWASP/OSINT, Penetration Testing, UI/UX, VAPT (`vapt-services.js`), Vulnerability Scanning, Web Development, Web Security Testing.
  - **11 Internships (`website/internships/`):** 4/8/12/24 weeks, AI/ML, Cybersecurity, Fullstack, Internship Certificate, Live Projects, Placement Assistance.
  - **Resources & About (`website/about/`, `website/resources/`):** About, Blogs, Campus Ambassador, Team, Who We Are, Privacy Policy, Terms & Conditions, Contact.
- **Auth, Commerce & Dashboards (`website/` + `api/`):**
  - `login.html`, `signup.html`, `payment.html`, `payment.js`, `auth.js`, `database.js`, `firebase-config.js` (Firebase v10.8 CDN ES modules), `firestore.rules`, `storage.rules`.
  - Role dashboards: `dashboard.html` (student), `instructor-dashboard.html`, `admin-dashboard.html`.
  - PHP backend: `api/create-order.php`, `api/verify-payment.php` (Razorpay integration reading `../.env`).
  - Apache routing: `.htaccess` (clean URL rewrites + legacy uppercase SEO paths like `/Cyber-Security`, `/Ethical-Hacking`, `/Who-We-Are`, `/Contact-Us`).

### Baseline Quality & Slop Scan Results (Pre-Upgrade)
Running our newly installed tools against `index.html` and `style.css` revealed concrete issues to eliminate during the rebuild:
- **Hallmark `sloplint.mjs` (`index.html`):** `634 FAIL, 169 REFLEX, 45 WARN`
  - Pure `#000` / `#fff` literals and hundreds of untokenized colors outside `:root`.
  - `transition: all` on 16+ selectors and keyframe animations mutating `top`, `left`, `width`, `height` instead of `transform` / `opacity`.
  - `100vh` hero sizing instead of `dvh` / `svh`, 4 font families loaded simultaneously (`Montserrat`, `Courier New`, `Inter`, `Font Awesome`), off-4px padding/margins, and missing `tabular-nums` on prices.
- **Impeccable `detect` (`index.html`, `style.css`):**
  - **WCAG AA Contrast Failures:** `#ffffff` on `#ff0000` (`4.0:1`), `#666666` on `#000000` (`3.7:1`), `#cc0000` on `#070707` (`3.4:1`), `#990000` on `#070707` (`2.3:1`).
  - **Visual Anti-Patterns:** Widespread zero-offset `#ff0000` `dark-glow` halos, bounce/elastic easing (`cubic-bezier(0.175, 0.885, 0.32, 1.275)`), `codex-grid-background`, and `repeating-stripes-gradient`.

### Critical Security & UX Fixes Needed During Upgrade
1. **Harden `api/verify-payment.php` & `api/create-order.php`:**
   - Remove `debug` JSON output in `api/verify-payment.php` (currently leaks `secret_hint`, `payload`, and `expected` HMAC signature on mismatch!).
   - Stop writing raw payment payloads and secret hints into web-accessible `api/logs/` (or move logs outside `public_html` and block `/api/logs` in `.htaccess`).
   - Replace `Access-Control-Allow-Origin: *` with your production origin allowlist, and re-enable cURL SSL host/peer verification (`CURLOPT_SSL_VERIFYHOST = 2`, `CURLOPT_SSL_VERIFYPEER = true`).
2. **Protect Dotfiles & Dev Artifacts in `.htaccess`:**
   - Block public HTTP access to `.env`, `.git`, `.agents/`, `.references/`, `.hallmark/`, `.impeccable/`, `DESIGN.md`, `PRODUCT.md`, `AGENTS.md`, `UPGRADE_PLAN.md`, `scratch/`, and `api/logs/`.
3. **Remove Anti-UX Scripts (`script.js`, `style.css`):**
   - Stop blocking right-click context menus, `F12`/DevTools shortcuts, and `user-select: none` across content.
4. **Confirm Unverified Copy (`PRODUCT.md`):**
   - Confirm whether `"50,000+ graduates"` in legacy meta descriptions and `"© 2024"` in footer copy should be updated to verified current figures before launch.

---

## 2. How the Eight Repositories Work Together

| Repo | Role in Upgrade | Workspace / Global Location |
| :--- | :--- | :--- |
| **`pbakaus/impeccable`** | Design workflow commands (`/impeccable shape`, `critique`, `audit`, `polish`, `harden`) & deterministic detector (`impeccable.cmd detect`) | `.agents/skills/impeccable/` (binary at `scripts/bin/windows-x64/impeccable.exe`) |
| **`Nutlope/hallmark`** | Anti-AI-slop enforcement, `redesign` preservation checks (`sloplint --before` / `--kept`), and `sloplint.mjs --render` browser audit | `.agents/skills/hallmark/` |
| **`VoltAgent/awesome-design-md`** | Reference aerospace/tactical specs (`spacex`, `x.ai`, `palantir`, `raycast`) distilled into our locked root `DESIGN.md` | `.references/awesome-design-md/` -> `DESIGN.md` |
| **`shadcn/originui`** | Accessible React + Tailwind primitives & 601 blocks (`navbar`, `table`, `tabs`, `stepper`, `timeline`, `tree`, `dialog`, `input`, `select`, `badge`) | `.references/originui/` + `.agents/skills/originui/` |
| **`magicuidesign/magicui`** | Animated signature components (`globe`, `bento-grid`, `magic-card`, `marquee`, `terminal`, `file-tree`, `blur-fade`, `shiny-button`, `number-ticker`) | `.references/magicui/` + `.agents/skills/magic-ui/` |
| **`DietrichGebert/ponytail`** | Minimal-diff / YAGNI coding rules (`rules/AGENTS.md`) plus `/ponytail-review`, `/ponytail-audit`, and `/ponytail-debt` checks across all projects | Global plugin (`~/.gemini/config/plugins/ponytail/`) + `.references/ponytail/` |
| **`motiondivision/motion`** | React motion engine (`useScroll`, `useTransform`, `useSpring`, `layoutId`, `AnimatePresence`) powering scroll parallax and shared-layout transitions | `.references/motion/` + `motion` dependency in `app/` |
| **`nextlevelbuilder/ui-ux-pro-max-skill`** | Searchable UI/UX & motion guidelines (`Cybersecurity Platform`, `Coding Bootcamp`, `HUD / Sci-Fi FUI`, `3D & Hyperrealism`, `motion.csv`) | `.references/ui-ux-pro-max-skill/` + `.agents/skills/ui-ux-pro-max/` |

---

## 3. Target Architecture (Vite + React + TS + Tailwind v4)

### Proposed Build & Deployment Model
Because production runs on Apache `public_html` with PHP endpoints in `api/`, keep the existing site untouched while scaffolding the new app (e.g., in `app/` or transitioning cleanly on a branch), compiling `dist/` to static HTML/JS/CSS:
- **Routing:** `react-router-dom` with SPA fallback in `.htaccess` (`RewriteRule ^ index.html [L]` only after skipping `/api/`, `/images/`, existing static files, and preserving 301/rewrite support for legacy SEO slugs like `/Cyber-Security`).
- **Data-Driven Catalogs:** Consolidate the 13 duplicate course HTML files, 13 roadmap HTML files, 16 service HTML files, and 11 internship HTML files into typed TypeScript data modules (`src/data/courses.ts`, `src/data/roadmaps.ts`, `src/data/services.ts`, `src/data/internships.ts`) rendered through shared layouts—eliminating hundreds of lines of duplicated CSS/HTML.
- **Preserved Backend Contracts:**
  - Keep Firebase Auth/Firestore (`website/firebase-config.js` migrated cleanly to `src/lib/firebase.ts` using `import.meta.env.VITE_*`).
  - Keep `api/create-order.php` & `api/verify-payment.php` contract and the cybersecurity discount exclusion rules from `website/payment.js`.

### Page-by-Page Component Mapping (Origin UI + Magic UI)

1. **Global Header, Navigation & Cart Drawer:**
   - **Origin UI:** `navbar` (`comp-577`..`comp-596` responsive header + mobile popover), `dialog` / `sheet` for Cart Drawer and Promo Offers modal, `badge` for cart counts.
2. **Home Landing (`/` — `Persuade` Mode):**
   - **Hero:** Clean `Space Grotesk` headline (`Secure. Learn. Upgrade.`), concise 1-sentence value prop, single `Magic UI shiny-button` primary CTA + `Origin UI button` secondary CTA, and `Magic UI globe` (replacing heavy `vanta.net` + multi-layer `canvas` stack) with live `JetBrains Mono` `tabular-nums` threat telemetry.
   - **Why DSS / Internships Bento:** `Magic UI bento-grid` + `magic-card` (subtle border spotlight, zero neon glow slop) + `number-ticker` for verified metrics.
   - **Course & Domain Preview:** Filterable tabs (`Origin UI tabs`) + `Magic UI terminal` / `file-tree` interactive preview for Ethical Hacking / SOC / Full-Stack labs.
   - **Partner / Tooling Strip (optional):** `Magic UI marquee` with `pauseOnHover` and clean monochrome SVG icons (only real tools/technologies taught).
3. **Course Catalog & Interactive Roadmaps (`/courses`, `/courses/:slug`, `/courses/:slug/roadmap`):**
   - **Origin UI:** `input` search & category filter `tabs`, `accordion` (`comp-334`) for syllabus modules, `timeline` (`comp-530`..`comp-541`) and `tree` (`comp-565`..`comp-576`) for interactive cybersecurity/AI/dev roadmaps, `breadcrumb` (`comp-446`).
4. **Services & VAPT (`/services`, `/services/:slug`):**
   - **Origin UI:** `table` + `tabs` for VAPT scope/deliverable matrices, `Magic UI code-comparison` or `terminal` for vulnerability remediation demos, `stepper` for audit engagement stages.
5. **Internships & Certificate Verification (`/internships`, `/internships/:slug`):**
   - **Origin UI:** `stepper` (`comp-513`..`comp-529`) for 4/8/12/24-week track progression, `alert` / `banner` for cohort dates.
6. **Checkout, Auth & Role Dashboards (`/login`, `/signup`, `/payment`, `/dashboard`, `/instructor-dashboard`, `/admin-dashboard` — `Operate` Mode):**
   - **Origin UI:** `input` / `select` / `checkbox` / `radio` for checkout, GST/discount breakdown, and auth forms; `table` (`@tanstack/react-table` patterns from `comp-466`..`comp-485`) for student enrollments, instructor cohorts, and admin payment logs; `avatar`, `progress`, `dropdown`, `notification` (`sonner`), and `calendar-date-picker` for scheduling.

---

## 4. Phased Upgrade Execution Plan

### Phase 1: Scaffold & Design Tokens (Day 1)
1. Initialize Vite + React + TypeScript + Tailwind CSS v4 (`src/`) and configure `@/*` path aliases + `components.json` (Origin UI + `@magicui` registry).
2. Implement `DESIGN.md` tokens as Tailwind v4 `@theme` variables (`src/styles/tokens.css`), load `Space Grotesk`, `Plus Jakarta Sans`, and `JetBrains Mono`, and verify zero `#000000` / `#ffffff` / `#ff0000` contrast violations.
3. Port `images/` and verify Apache `.htaccess` + `api/*.php` dev proxy (`vite.config.ts` proxying `/api` to local PHP server).

### Phase 2: Core Shell, Data Models & Landing Page (Day 2)
1. Build shared `Navbar`, `Footer`, `CartContext`, and `AuthContext` (Firebase v10+ modular SDK).
2. Extract structured JSON/TS catalogs from existing HTML pages (`courses`, `roadmaps`, `services`, `internships`, `resources`, `offers`) so zero content or pricing is lost.
3. Build Home (`/`) with `impeccable` `shape` brief + `Magic UI` (`globe`, `bento-grid`, `magic-card`, `shiny-button`) + `Origin UI` controls. Run `impeccable detect` and `sloplint.mjs`.

### Phase 3: Catalogs, Roadmaps & Services (Day 3)
1. Implement `/courses`, `/courses/:slug`, `/courses/:slug/roadmap` (`Origin UI timeline`, `tree`, `accordion`).
2. Implement `/services`, `/services/:slug`, `/internships`, `/internships/:slug`, `/about`, `/resources/*`, and `/contact`.
3. Preserve all legacy `.htaccess` redirects and SEO metadata/JSON-LD per route.

### Phase 4: Commerce, Dashboards & Backend Hardening (Day 4)
1. Port `/login`, `/signup`, `/payment` (preserving Razorpay order/verify flow and cyber-domain discount exclusion logic).
2. Port Student, Instructor, and Admin dashboards using Origin UI `table`, `tabs`, `dialog`, and `sonner` notifications.
3. Harden `api/create-order.php`, `api/verify-payment.php`, and `.htaccess`.

### Phase 5: Audit, Polish & Deployment Gate (Day 5)
1. Run `/impeccable critique`, `/impeccable audit`, `/ponytail-review`, and `/ponytail-debt` across desktop (`1280x800`, `1440x900`) and mobile (`390x844`).
2. Run deterministic checks until clean:
   - `npm.cmd run build` (clean static `dist/`)
   - `cmd /c ".agents\skills\impeccable\scripts\impeccable.cmd detect dist/"`
   - `node .agents/skills/hallmark/scripts/sloplint.mjs dist/ --render`
3. Verify legacy URLs, Firebase Auth/Firestore permissions, and Razorpay test order verification against PHP endpoints before switching production `public_html`.
