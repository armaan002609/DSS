---
name: Dark Space Security
description: Cinematic cyber-aerospace design system combining full-bleed 3D WebGL depth, floating command HUDs, editorial scale, and accessible crimson telemetry.
colors:
  canvas: "#05060a"
  surface: "#0b0d13"
  surface-elevated: "#11141d"
  surface-card: "#171b26"
  ink: "#f4f4f6"
  ink-muted: "#c2c5d0"
  ink-subtle: "#8d909e"
  primary: "#c8141e"
  primary-hover: "#a61018"
  on-primary: "#f4f4f6"
  signal-red: "#ff4d57"
  signal-soft: "rgba(255, 77, 87, 0.14)"
  terminal-teal: "#2dd4bf"
  cyber-violet: "#9b8cff"
  hairline: "#1e2230"
  hairline-strong: "#34394d"
  success: "#22c55e"
  warning: "#fbbf24"
  error: "#ff4d57"
typography:
  display-xxl:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "5.75rem"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.035em"
  display-xl:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  heading-lg:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  heading-md:
    fontFamily: "Rethink Sans, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body-lg:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body-md:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "8px"
  lg: "12px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 26px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 26px"
  hud-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: Dark Space Security

## Overview

**Creative North Star: "Mission Control in Orbit"**

Replacing generic dark SaaS card grids, Dark Space Security draws structural discipline from aerospace and tactical platforms (`spacex`, `x.ai`, and `palantir` in `.references/awesome-design-md/`): a deep space-black canvas (`#05060a`), full-bleed interactive 3D WebGL depth without boxy containment frames, dramatic monumental display typography (`Rethink Sans` up to `92px`), real domain photography chapters with clean directional scrims, and crisp `pill` action controls.

**Key Characteristics:**
- Full-bleed edge-to-edge 3D WebGL hero stage and sweeping 3D Threat Intelligence Globe with floating translucent aerospace HUDs.
- High-scale typographic hierarchy (`5.75rem` display hero down to crisp `0.8125rem` `JetBrains Mono` telemetry with `tabular-nums`).
- Full-bleed photographic domain showcases using real assets in `images/` instead of repetitive small-icon card grids.
- Sharp `1px` architectural hairlines (`#1e2230`) and `pill` CTAs (`9999px`) with zero blurred neon `box-shadow` halos.

## Colors

### Primary
- **Crimson Action** (`#c8141e`): Primary CTA pills and high-priority enrollment actions (5.5:1+ contrast with `#f4f4f6`).
- **Crimson Hover** (`#a61018`): Hover/pressed fill state.
- **Signal Red** (`#ff4d57`): Telemetry indicators, orbital accents, active route markers, and display accent words (5.9:1+ on `#0b0d13`).

### Secondary
- **Terminal Teal** (`#2dd4bf`): Live lab status, defensive SOC metrics, and verified state highlights.
- **Cyber Violet** (`#9b8cff`): Secondary telemetry arc accent (7.1:1 on `#0a0b10`).

### Neutral
- **Space Canvas** (`#05060a`), **Aerospace Panel** (`#0b0d13`), **Elevated Input** (`#11141d`), **Active Row** (`#171b26`).
- **Ink Primary** (`#f4f4f6`), **Ink Muted** (`#c2c5d0`), **Ink Subtle** (`#8d909e`), **Hairline** (`#1e2230`), **Hairline Strong** (`#34394d`).

## Typography

**Display / UI Body / Telemetry-Mono Fonts:** `Rethink Sans` for monumental display and section titles, `Archivo` for crisp readable body copy and controls, and `JetBrains Mono` (`tabular-nums`) for threat counters, clocks, CLI labs, and pricing.

## Layout

- **Full-Bleed Chapters + Capped Content Measures:** Hero WebGL, Threat Globe, and photographic domain banners span full viewport width (`100%`), while inner editorial grids and navigation sit cleanly inside `max-w-7xl` (`1280px`) with generous vertical pacing (`80px–112px`).
- **Overflow Safety:** `overflow-x: clip` on `html` and `body`; `min-h-[100dvh]` on the full-bleed hero stage.

## Elevation & Depth

- Directional dark scrims (`linear-gradient(90deg, rgba(5,6,10,0.92) 0%, rgba(5,6,10,0.55) 55%, rgba(5,6,10,0.2) 100%)`) protect text legibility directly over 3D WebGL and photography without boxing the 3D scene in borders.
- Translucent HUD surfaces (`rgba(11, 13, 19, 0.78)` + `backdrop-filter: blur(12px)` + `1px solid #1e2230`) float cleanly over live 3D maps.

## Shapes

- **CTAs:** Full `pill` (`9999px`) outline and solid action buttons inspired by `spacex` and `x.ai`.
- **Architectural Panels & Inputs:** Tight `2px–8px` technical corners (`xs`/`sm`/`md`), never puffy `24px` bubble cards.

## Components

- **Floating Aerospace Navbar:** Translucent top bar sitting directly over the full-bleed hero canvas.
- **Full-Bleed 3D Hero Stage:** Unframed WebGL Three.js space field + offset 3D orbital cryptographic core reacting to pointer & scroll.
- **Floating HUD Threat Globe:** Large Three.js 3D Earth with live attack arcs, vector filters, and translucent telemetry overlays.
- **Interactive Duration Stage & Photo Chapters:** Interactive 4–24 week selector and full-bleed domain photo bands replacing generic SaaS cards.

## Do's and Don'ts

### Do:
- **Do** let 3D WebGL and full-bleed photography breathe across the full viewport width without enclosing hero 3D canvases in bordered square boxes.
- **Do** maintain WCAG AA contrast (`>= 4.5:1`) via dark gradient scrims over imagery and 3D backgrounds.
- **Do** keep `prefers-reduced-motion` static fallbacks, `text-wrap: balance/pretty`, and explicit transition properties.

### Don't:
- **Don't** regress into repetitive 2x2 / 3-column small-icon SaaS card grids or bordered square frames around 3D scenes.
- **Don't** use pure `#000000` / `#ffffff`, `#ff0000` button backgrounds, zero-offset neon halos, `transition: all`, or eyebrow pill chips above Hero `<h1>`.
