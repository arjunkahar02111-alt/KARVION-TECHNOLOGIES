# Design System & UI/UX Specification (`design.md`)

> **Core Directive:** Preserve the established dark obsidian, editorial serif, and liquid-glass UI/UX visual language as the single source of truth. Do **not** invent a generic light corporate theme or replace the visual aesthetic. Adapt the layout, components, and tokens cleanly from a single-person showcase into a multi-service enterprise platform—while fixing the specific CSS, contrast, mobile, and media bugs identified in the reference implementation.

---

## 1. Visual Identity & Color Tokens

### 1.1 Core Palette
Define semantic CSS custom properties in `:root` (compatible with Tailwind CSS v4 `@theme` / utility classes):

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg` / Canvas | `#0a0a0a` (`0 0% 4%`) | Primary page background (`html`, `body`, section backgrounds) |
| `--surface` / Elevated | `#141414` (`0 0% 8%`) | Floating pill navbar, cards, terminal header, input surfaces |
| `--surface-strong` | `rgba(18, 18, 18, 0.85)` (`#121212d9`) | Modals, command palette, mobile drawer |
| `--text` / Primary Text | `#f5f5f5` (`0 0% 96%`) | Headings, high-contrast body text |
| `--text-secondary` | `#d4d4d4` (`neutral-300`) | Supporting descriptions, list items |
| `--muted` / Tertiary | `#a3a3a3` (`neutral-400`) / `#737373` (`neutral-500`) | Eyebrows, metadata, timestamps (never use lower than `neutral-400` for essential body copy on `#0a0a0a`) |
| `--stroke` / Border | `rgba(255, 255, 255, 0.10)` (`border-white/10`) | Default card & pill borders (`border-white/15` or `/20` on modals/hover) |
| `--accent-start` | `#89AACC` | Ice-blue gradient start, icons, mono highlights, focus borders |
| `--accent-end` | `#4E85BF` | Steel-blue gradient end |
| `--status-active` | `#34d399` (`emerald-400`) | Active/operational badges (only when genuinely applicable; never fake live status) |
| `--status-warn` | `#fbbf24` (`amber-400`) | Beta / In-Development product status pills |
| `--status-error` | `#f87171` (`red-400`) | Form validation & error alerts |

### 1.2 Signature Gradients
```css
.accent-gradient {
  background: linear-gradient(90deg, #89aacc, #4e85bf);
}

.accent-text-gradient {
  background: linear-gradient(90deg, #89aacc, #4e85bf);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
```
> **Contrast Guardrail:** Never place `.accent-text-gradient` (`#89aacc` → `#4e85bf`) directly over bright, warm, or textured video/image areas without a dark gradient scrim (`bg-black/65` minimum) behind it.

---

## 2. Typography System

Load fonts via `next/font/google` (preferred for zero CLS and self-hosting) or preconnected Google Fonts:

1. **Display / Editorial Accent (`--font-display`):**
   - **Font:** `Instrument Serif` (Regular `400`, Italic `400`)
   - **Class:** `.font-display` (`font-family: 'Instrument Serif', serif; font-style: italic;`)
   - **Usage:** Hero headline, second-word emphasis in section titles (e.g., `Engineering` *`evolved`*, `Featured` *`deployments`*), service card titles, metric numerals, article/modal headings.
2. **Body & UI (`--font-body`):**
   - **Fonts:** `Inter` (`300, 400, 500, 600, 700`) with `Barlow` fallback
   - **Class:** `.font-body` (`font-family: var(--font-inter), var(--font-barlow), system-ui, -apple-system, sans-serif;`)
   - **Usage:** Navigation, paragraphs, buttons, form controls, descriptions.
3. **Technical / Telemetry (`--font-mono`):**
   - **Font:** `JetBrains Mono` or system monospace stack
   - **Usage:** Section eyebrow codes (`// SYSTEM ARCHITECTURE`), status pills (`BETA`, `AVAILABLE`), CLI terminal (`KARVION_OS`), keyboard shortcuts (`Ctrl+K`), IDs (`KT-ENQ-2026-0042`).

### Type Scale
* **Hero H1:** `text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-display italic leading-[0.9] tracking-tight`
* **Section H2:** `text-4xl sm:text-5xl md:text-6xl tracking-tight` (mixing `font-body font-medium` + `font-display italic` emphasis span)
* **Eyebrow:** `text-xs font-body text-neutral-400 uppercase tracking-[0.3em]` preceded by a `w-8 h-px bg-neutral-800` divider line
* **Card Title:** `text-xl sm:text-2xl` (sans) or `text-2xl sm:text-3xl font-display italic` (capabilities/featured)
* **Body Copy:** `text-sm md:text-base font-body font-light leading-relaxed text-neutral-300`

---

## 3. Liquid-Glass Surface System & Specular Borders

### 3.1 `.liquid-glass` and `.liquid-glass-strong`
> **CRITICAL FIX OVER REFERENCE SITE:** Always place `.liquid-glass` and `.liquid-glass-strong` inside `@layer components` (never unlayered!) and **do not hardcode `position: relative` inside `.liquid-glass`** if components also use `absolute` or `fixed` positioning. Default positioning should only be applied if not overridden, or use utility `relative` on the element itself so `absolute top-5 right-5` close buttons inside modals stay in the top-right corner instead of collapsing to the top-left.

```css
@layer components {
  .liquid-glass {
    position: relative; /* Safe inside @layer components so @layer utilities .absolute/.fixed win */
    overflow: hidden;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.10);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.10);
    transform: translateZ(0);
  }

  .liquid-glass::before {
    content: "";
    position: absolute;
    inset: 0;
    padding: 1.2px;
    border-radius: inherit;
    pointer-events: none;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.30),
      rgba(255, 255, 255, 0.10),
      transparent 40%,
      transparent 60%,
      rgba(255, 255, 255, 0.10),
      rgba(255, 255, 255, 0.30)
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
  }

  .liquid-glass::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(
      260px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
      rgba(137, 170, 204, 0.14),
      transparent 65%
    );
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .liquid-glass:hover::after {
    opacity: 1;
  }

  .liquid-glass-strong {
    position: relative;
    overflow: hidden;
    background: rgba(18, 18, 18, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.15);
    transform: translateZ(0);
  }
}
```

### 3.2 Pointer Spotlight Hook
Attach a single throttled (`requestAnimationFrame`) `pointermove` listener at the app shell level updating `--mouse-x` and `--mouse-y` on the nearest `.liquid-glass` ancestor (disabled on touch-only devices to save battery).

---

## 4. Layout & Core UI Components

### 4.1 Global Shell
* **Scroll Progress Bar:** `fixed top-0 left-0 right-0 z-[70] h-[2px]` with `.accent-gradient` and subtle blue glow (`0 0 12px rgba(137, 170, 204, 0.7)`).
* **Floating Pill Header (`<header>`):**
  * Centered `fixed top-0 pt-4 md:pt-6 px-4 z-50`.
  * Inner pill: `rounded-full backdrop-blur-xl border border-white/10 bg-[#141414]/85 px-2 py-1.5`.
  * **Left:** Karvion geometric monogram mark + brand link (`KARVION`).
  * **Center Desktop Nav:** Primary enterprise routes (`Services`, `Solutions`, `Products`, `Projects`, `Industries`, `Insights`, `About`) — keep top-level nav to **6–7 items max** with clean mega-menu or dropdown for the 14 service divisions so the pill never wraps.
  * **Right:** Search / Command Palette trigger (`Ctrl+K`) + Primary CTA pill (`Start a Project ↗` / `Request Quote ↗`) with gradient hover halo.
  * **Mobile (`< lg`):** Compact pill with Logo + Primary CTA + Hamburger drawer (`rounded-3xl bg-[#141414]/95 backdrop-blur-2xl`).
* **Skip-to-Content Link:** Visually hidden link at top of `<body>` becoming visible on `:focus-visible`.

### 4.2 Ambient Backdrop (`AmbientBackdrop`)
* Faint drifting `64px` blueprint grid (`opacity-[0.045]`, `rgba(137, 170, 204, 0.35)`).
* 2–3 slow-drifting blurred radial orbs (`#89AACC` / `#4E85BF`).
* 4 subtle glowing `.ambient-mote` dots.
* Vertical edge fade (`bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a]`) so sections seam invisibly.

### 4.3 Enterprise Adaptation of Key Sections
1. **Hero Section:**
   * Keep the full-bleed dark atmospheric visual backdrop (lightweight optimized WebM/MP4 or WebGL/gradient canvas — **do not** bundle `hls.js` unless actively streaming live HLS).
   * Add a stronger dark radial scrim (`bg-gradient-to-t from-[#0a0a0a] via-black/55 to-black/65`) so hero copy and gradients maintain >= 4.5:1 WCAG AA contrast.
   * **Eyebrow Pill:** `KARVION TECHNOLOGIES · GLOBAL ENGINEERING & SECURITY` (no fake "online" status or fake visitor counters).
   * **H1:** Clear enterprise positioning (e.g., *Karvion Technologies* / *Engineering Secure, Intelligent Systems*).
   * **Rotating Focus Pill / Subheadline:** Cycles core divisions (`Cybersecurity & Pentesting`, `Full-Stack & SaaS Engineering`, `AI & LLM Systems`, `API & Cloud Infrastructure`).
   * **CTAs:** `Start a Project ↗` (primary white pill → Enquiry/Quote), `Explore Services` (glass pill), `>_ KARVION_OS` (optional interactive service/capability explorer terminal).
   * **Atmosphere / Domain Switcher (Mobile Fix):** If keeping the 4-mode atmosphere selector, use `flex-wrap justify-center` or `grid-cols-2 sm:flex` on viewports `< 640px` so labels like `"Quiet Dawn"` **never clip off-screen**.
2. **Services Directory & Division Mega-Grid:**
   * Ensure all service cards sit over a **darkened scrim (`bg-black/70` minimum)** so text over background video/imagery is always crisp.
   * Clicking any service division navigates to `/services/[slug]` (dedicated page), and clicking **"Request This Service"** pre-populates the Enquiry Modal/Page with that service pre-selected.
3. **Bento Grid (Featured Projects & Case Studies):**
   * Use consistent row heights (`md:auto-rows-[320px]` or matching aspect classes per row) so adjacent `7+5` cards align cleanly at the bottom edge.
   * Give status badges (`DEPLOYED`, `INTERNAL`, `BETA`) a solid dark pill backdrop (`bg-black/75 border-white/15`) instead of ultra-transparent `#ffffff08` so badges remain legible over bright thumbnails.
   * Replace duplicate stock photos with **project-specific screenshots, architecture diagrams, or generated dark-mode UI mockups**.
4. **Skills / Technology Matrix:**
   * Filterable pill bar (`All`, `Cybersecurity`, `Full-Stack & SaaS`, `AI & ML`, `APIs & Data`, `Cloud & DevOps`, `Game & Reverse Eng.`) with `.liquid-glass` capability cards.
5. **Footer & Marquee (`<footer>`):**
   * **Fix Marquee CSS:** Remove `inline-block` from `.marquee-inner` and keep `flex w-max items-center gap-8` so `gap-8` spaces all marquee items cleanly.
   * Render the full 5-column enterprise footer (`Brand Summary`, `Company`, `Services`, `Resources`, `Legal` + `admin@karviontechnologies.in` + configured social links + copyright).
6. **Command Palette (`Ctrl+K` / `⌘K`) & `KARVION_OS` Terminal:**
   * Repurpose the `Ctrl+K` Command Palette as **Global Site Search + Quick Navigation** (search across all 30 pages, 14 service divisions, products, case studies, FAQs, and blog articles).
   * Keep the interactive terminal modal as an **enterprise engineering explorer** (`help`, `services`, `products`, `security-scope`, `stack`, `contact`, `quote`, `clear`) — remove personal/freelancer lines like `"Level 5 Clearance"` or `"Hello Arjun"`.
   * **Never leak internal vendor names** (e.g., do not display `"Resend"` as a UI hint in the Command Palette).

---

## 5. Accessibility, Motion & Performance Requirements

1. **Modal & Dialog Accessibility (Mandatory):**
   * All modals (Enquiry, Project Preview, Article Reader, Terminal, Command Palette) must use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trapping while open, `Escape` key to close, backdrop click to close, and restore focus to the trigger element on close.
2. **Focus Styles:**
   * Never remove focus rings without replacement. Apply `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]` across all interactive buttons, links, and form inputs.
3. **Reduced Motion Support:**
   * Add global CSS `@media (prefers-reduced-motion: reduce)` disabling `.animate-grid-drift`, `.animate-train-bob`, `.ambient-mote`, `.animate-gradient-shift`, and marquee auto-scroll, and pause background autoplay videos when reduced motion is preferred.
4. **First-Paint & Preloader Policy:**
   * **Do not block First Contentful Paint behind a 1.5s–3s fullscreen preloader curtain** on corporate pages (`Services`, `Contact`, `Blog`, etc.) — this harms Core Web Vitals (LCP) and conversion rates. If an intro sequence is retained on `/`, cap it to optional/first-session-only or instant skip without hiding `<h1>` from crawlers.
5. **Media & Bundle Discipline:**
   * Do **not** ship `hls.js` (~599 KB) unless a verified, CORS-enabled HLS stream is live; prefer native `<video>` with compressed MP4/WebM + poster image (`preload="metadata"`).
   * Lazy-load heavy interactive modals, charts, and code-split admin/portal routes so public landing JS stays lean.
