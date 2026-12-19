---
name: originui
description: >-
  Use when building or upgrading React + Tailwind CSS UI primitives, forms,
  navigation bars, tables, dialogs, steppers, timelines, trees, or dashboard
  controls using the local Origin UI component collection.
---

# Origin UI (Local Registry & Vite Adaptation)

Use the cloned Origin UI repository at `.references/originui/` as the primary library for accessible, production-grade React + Tailwind CSS UI building blocks (forms, inputs, navbars, tables, tabs, steppers, timelines, trees, dialogs, notifications, and dashboard controls).

## Local Paths

- **Component catalog config:** `.references/originui/config/components.ts`
- **Registry manifest:** `.references/originui/registry.json`
- **601 composed components (`comp-01.tsx` .. `comp-601.tsx`):** `.references/originui/registry/default/components/`
- **UI primitives (Radix / React Aria wrappers):** `.references/originui/registry/default/ui/`
- **Shared utility (`cn`):** `.references/originui/registry/default/lib/utils.ts`
- **Hooks:** `.references/originui/registry/default/hooks/`

## Component Categories in `config/components.ts`

`accordion`, `alert`, `avatar`, `badge`, `banner`, `breadcrumb`, `button`, `calendar-date-picker`, `checkbox`, `image-cropper`, `dialog`, `dropdown`, `file-upload`, `event-calendar`, `input`, `navbar`, `notification`, `pagination`, `popover`, `radio`, `select`, `slider`, `stepper`, `switch`, `table`, `tabs`, `textarea`, `timeline`, `tooltip`, `tree`.

## Workflow

1. **Locate matching components:**
   Search `.references/originui/config/components.ts` for the category slug (e.g. `navbar`, `table`, `timeline`, `stepper`, `dialog`, `input`), then inspect the corresponding `comp-*.tsx` files in `.references/originui/registry/default/components/`.
2. **Inspect dependencies:**
   Check the component's imports (for example `lucide-react`, `radix-ui`, `@tanstack/react-table`, `react-aria-components`, `cmdk`, `sonner`, `@remixicon/react`) and ensure needed UI primitives from `.references/originui/registry/default/ui/` are copied into `src/components/ui/`.
3. **Adapt from Next.js to Vite + React + TypeScript + Tailwind CSS v4:**
   - Remove `"use client"` directives if unused, or keep harmlessly.
   - Replace `next/link` with React Router `<Link>` or `<a href="...">`.
   - Replace `next/image` with standard `<img>` (with explicit `width`/`height` and `loading="lazy"` where appropriate).
   - Rewrite Origin UI import aliases:
     - `@/registry/default/ui/...` -> `@/components/ui/...`
     - `@/registry/default/lib/utils` -> `@/lib/utils`
     - `@/registry/default/hooks/...` -> `@/hooks/...`
   - Map all colors, borders, radii, and typography to the tokens defined in root `DESIGN.md` rather than keeping Origin UI default zinc colors verbatim.
4. **Verify:**
   Confirm TypeScript compilation (`tsc -b`), accessibility (keyboard navigation, `:focus-visible`, ARIA attributes), and run `impeccable` / `hallmark` checks on the rendered output.
