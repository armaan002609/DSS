# Dark Space Security — Workspace Rules & Repo Integration

This workspace holds the **Dark Space Security** website (`darkspacesecurity.com`). The current static site (`index.html`, `style.css`, `script.js`, `website/`, `api/*.php`, `.htaccess`) remains intact until the upcoming upgrade to **Vite + React + TypeScript + Tailwind CSS** (compiling static `dist/` for Apache `public_html` alongside `api/*.php` and Firebase).

## Authoritative Context Files

Read these before designing, scaffolding, or modifying UI:
1. `PRODUCT.md` — Product truth, audiences, backend/hosting constraints, legacy SEO redirects, and unverified claims to confirm.
2. `DESIGN.md` — Locked design tokens, color contrast rules, 3-font typography, spacing, and anti-slop constraints.
3. `UPGRADE_PLAN.md` — Migration roadmap, security hardening items, and component mapping across all five repositories.

## Global & Active Agent Skills

- **Global Antigravity Plugin (`ponytail`):** Installed globally across all projects (`~/.gemini/config/plugins/ponytail/`), providing always-on YAGNI / minimal-diff rules (`rules/AGENTS.md`) plus `/ponytail`, `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`, and `/ponytail-task-to-pr`. Use `/ponytail-review` and `/ponytail-audit` during the Vite + React migration to avoid over-engineering, unused abstractions, and unrequested dependencies.

## Active Project Skills (`.agents/skills/`)

- **`impeccable`** (`.agents/skills/impeccable/`): Design planning (`shape`), visual refinement (`bolder`, `quieter`, `polish`, `harden`, `adapt`, `optimize`), UX review (`critique`), and technical checks (`audit`).
  - Local Windows engine binary is installed at `.agents/skills/impeccable/scripts/bin/windows-x64/impeccable.exe` (verified v0.1.51).
  - Run context/detector via: `cmd /c ".agents\skills\impeccable\scripts\impeccable.cmd detect <paths>"`
- **`hallmark`** (`.agents/skills/hallmark/`): Anti-AI-slop design rules, `redesign` / `audit` modes, and automated browser/static linter.
  - Because `DESIGN.md` exists at project root, it overrides Hallmark theme deals so every upgraded page shares one unified Dark Space Security system.
  - Run static/rendered lint via: `node .agents/skills/hallmark/scripts/sloplint.mjs <path-or-dir>` (add `--render` when Puppeteer + Chrome are checking a running dev server).
- **`magic-ui`** (`.agents/skills/magic-ui/`): Animated React + Tailwind components (`globe`, `bento-grid`, `magic-card`, `marquee`, `terminal`, `file-tree`, `blur-fade`, `shiny-button`, etc.). Local registry source lives in `.references/magicui/apps/www/registry/magicui/`.
- **`originui`** (`.agents/skills/originui/`): Accessible React + Tailwind primitives & 601 composed UI blocks (`navbar`, `table`, `timeline`, `stepper`, `tree`, `dialog`, `tabs`, `input`, etc.). Local source lives in `.references/originui/registry/default/`.
- **`ui-ux-pro-max`** (`.agents/skills/ui-ux-pro-max/`): Searchable UI/UX style, typography, color, UX heuristic, and motion datasets (`data/*.csv` including `Cybersecurity Platform`, `Coding Bootcamp`, `HUD / Sci-Fi FUI`, `3D & Hyperrealism`, and `motion.csv`).

## Local Reference Repositories (`.references/`)

All eight repositories are cloned locally under `.references/` (gitignored; never deploy `.references/` or `.agents/` to public web root):
1. `.references/impeccable` — `https://github.com/pbakaus/impeccable.git`
2. `.references/awesome-design-md` — `https://github.com/VoltAgent/awesome-design-md.git` (reference dark dev-tool specs in `design-md/spacex/`, `design-md/x.ai/`, `design-md/palantir/`, `design-md/raycast/`, `design-md/linear.app/`)
3. `.references/hallmark` — `https://github.com/Nutlope/hallmark.git`
4. `.references/originui` — `https://github.com/shadcn/originui.git`
5. `.references/magicui` — `https://github.com/magicuidesign/magicui.git`
6. `.references/ponytail` — `https://github.com/DietrichGebert/ponytail.git` (also installed globally as an Antigravity plugin across all projects)
7. `.references/motion` — `https://github.com/motiondivision/motion.git` (powers `motion/react` `useScroll`, `useTransform`, `useSpring`, `layoutId`, and `AnimatePresence` choreography in `app/`)
8. `.references/ui-ux-pro-max-skill` — `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git` (installed in `.agents/skills/ui-ux-pro-max/`)

## Optional Magic UI MCP Server Setup

When running a React upgrade session, Magic UI's official MCP server can be added to global Antigravity config (`~/.gemini/config/mcp_config.json`) via:
```bash
npx @magicuidesign/cli@latest install antigravity
```
Or configured under `mcpServers`:
```json
{
  "magicuidesign-mcp": {
    "command": "npx",
    "args": ["-y", "@magicuidesign/mcp@latest"]
  }
}
```

## Engineering & Security Guardrails

- **Live Site Preservation:** Do not break or overwrite the existing live files (`index.html`, `website/`, `api/`) until the upgrade branch/build is explicitly underway.
- **Apache + PHP Compatibility:** Keep Razorpay PHP endpoints (`api/create-order.php`, `api/verify-payment.php`), legacy `.htaccess` redirects, and `images/` paths working in production.
- **PowerShell on Windows:** If `npm.ps1`/`npx.ps1` is blocked by execution policy, invoke `npm.cmd` / `npx.cmd` directly or run via `cmd /c`.
- **Mandatory Quality Gates (after UI changes):**
  1. Typecheck & build (`npm.cmd run build`)
  2. Impeccable detector (`cmd /c ".agents\skills\impeccable\scripts\impeccable.cmd detect <target>"`)
  3. Hallmark sloplint (`node .agents/skills/hallmark/scripts/sloplint.mjs <target>`)
  4. Lean & security check (`/ponytail-review` on changed code and `/ponytail-debt` before shipping)
