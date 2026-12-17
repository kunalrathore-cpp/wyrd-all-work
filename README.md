# All work — Redesigning the 10:00 AM Studio Triage Screen

A redesign of Wyrd Media Labs' **All work** screen built with **React, TypeScript, Vite, CSS Modules, and `pnpm`**, powered directly by the live JSON files in [`data/`](data/).

The goal was simple: when someone on the production team opens **All work** at **10:00 AM**, they shouldn't have to read 50 uniform rows to figure out what is late or stuck. Every critical question should be answerable in **under 5 seconds**—on a laptop or a phone, in light or dark mode, whether there are 0 jobs, 50 jobs, or 250 jobs.

---

## Visual Walkthrough (Before → After)

| Desktop Light (`Shoots & Prep` Triage) | Desktop Dark (`Shoots & Prep` Triage) |
| :---: | :---: |
| ![Desktop Light View](public/screenshots/light.png) | ![Desktop Dark View](public/screenshots/dark.png) |

| Mobile Light (375px Triage & Completed) | Mobile Dark (375px Triage & Completed) |
| :---: | :---: |
| ![Mobile Light View](public/screenshots/mobile_light.png) | ![Mobile Dark View](public/screenshots/mobile_dark.png) |

<details>
<summary>Original starting screen for comparison</summary>

![Original Starting Screen](docs/starting-screen.png)

</details>

---

## 1. Why the Original Screen Broke at 10:00 AM

Before touching any code, I inspected the starter markup, stylesheet, and the 50 items in [`data/work-items.json`](data/work-items.json) (with `today = 2026-11-20`). Five specific problems caused urgent work to disappear:

1. **Status Collision:** In the starter CSS/JS, `in_progress`, `client_review`, and `blocked` all rendered with the exact same amber diamond. A job like **`WRD-128`**—which was **blocked** *and* **4 days overdue**—looked visually identical to normal work in progress.
2. **Noise from Completed Work:** 9 out of 50 jobs were already `done`, yet they sat mixed inside the active list. Worse, finished jobs like `WRD-127` and `WRD-134` still displayed bright red `URGENT` labels—false alarms during morning standup.
3. **Sorted by ID Instead of Urgency:** The table sorted sequentially from `WRD-101` to `WRD-150`, burying **10 overdue active items**, **5 due-today items**, and **4 blocked items** in the middle of the page.
4. **Redundant Columns Eating Scan Space:** All **50 out of 50** job titles already contained the brand name (e.g., *"Location + props list for Sunrise Chai shoot"*), and 3 of the 5 clients only have one brand anyway. Showing separate `ID`, `Client`, and `Brand` columns pushed `WRD-xxx` into the prime left anchor and cramped narrower screens.
5. **Cryptic Initials & Dead Links:** Owners only appeared as initials (`MK · AK`) without using [`data/people-and-clients.json`](data/people-and-clients.json), and sidebar links (`Shoots`, `Post`, `Deliveries`, and the 5 clients) were non-functional `#` links.

---

## 2. The 3 Questions at 10:00 AM (Answered in Under 5 Seconds)

### Question 1 — *"What needs my attention right now?"*
- **How it's answered:** A 5-card **Triage Strip** right under the header immediately calls out **10 Overdue**, **4 Blocked**, **5 Due today**, and **8 Client review**, while the list itself automatically sorts and groups **Needs attention now** (`Overdue + Blocked` first, then `Overdue`, `Blocked`, `Due today`, and `Urgent`) at the very top with relative deadlines (`4d overdue`, `Due today`).

### Question 2 — *"Where is work stuck internally vs. waiting on clients?"*
- **How it's answered:** `Blocked` now has a crimson octagon stop badge and `Client review` has a slate-indigo eye badge (plus an overdue callout like `3 overdue` right inside the KPI card). Clicking either card isolates just internal blockers or client sign-offs in one click.

### Question 3 — *"What is on my plate, and who or which client is overloaded?"*
- **How it's answered:** A **Team Load** bar resolves initials against `people-and-clients.json` so you immediately see that Mihir (`11` active, `5!` at risk) and Sana (`12` active, `2!` at risk) carry the heaviest load, while Arjun has `3` of `4` active jobs stuck/late. One click filters to any person's queue, and sidebar client links carry red risk counters (`4!`) for accounts slipping behind.

---

## 3. What Was Removed, Grouped, Moved — and Why

| Decision | What Changed | Why (Tied to User Need) |
| :--- | :--- | :--- |
| **Reordered** | Replaced ID order with **Needs attention now** → **Active & upcoming** → **Completed** (collapsed by default). | Surfaces late and blocked work immediately; hides 9 finished rows from morning triage without deleting them. |
| **Removed / Folded** | Removed the standalone `Brand` column when already present in the title, moved `WRD-xxx` ID & `Type` into a muted sub-line, and cut dead `#` sidebar links (`Admin`, `Hiring`). | Gives the **Job Title** and **Relative Due Date** maximum clarity on both laptop and phone. |
| **Fixed Semantics** | Separated `Blocked`, `Client review`, `In progress`, `To do`, and `Done` by color + icon shape, and muted `URGENT` tags on completed jobs. | Eliminates false alarms and makes internal blockers unmistakable at a glance. |
| **Hidden Behind a Click** | Clicking any job row opens a **Job Detail Drawer** (right slide-over on desktop, bottom sheet on phone) with `ID`, `Client`, `Brand`, `Type`, `Stage`, exact `Due Date`, a plain-English diagnostic note, and resolved `Owner` cards. | Keeps the main list calm and scannable while preserving **100% of the data** one click away. |
| **Grouped & Wired** | Mapped all 11 job types into sidebar stages (`Shoots`, `Post`, `Deliveries`) and wired all 5 `Clients` to live filters with active + risk counts. | Turns passive navigation into real 10 AM filtering tools. |

---

## 4. States, Themes, Persistence & Motion

- **Three Live Data States (Top Bar):** Toggle **Normal (50)**, **Empty (0)**, and **5× Load (250)** anytime without touching JSON files.
- **5× Overloaded Resilience:** Progressive per-section rendering (`25` items initially + `Show 30 more / Show all`) keeps DOM paint fast, paired with a **Focus attention only** toggle so high-volume queues stay manageable.
- **Two Distinct Empty States:** Separates an empty workspace (`"Load normal data"` CTA) from a zero-match filter result (`"Reset all filters"` CTA).
- **Light & Dark Editorial Themes:** Warm studio paper (`#f4f1e6`) and warm charcoal dark (`#151411`) tokens with a pre-paint script (zero theme flash), cross-tab sync, and a GPU-composited **top-right to bottom-left View Transitions sweep** (respecting `prefers-reduced-motion`).
- **Refresh-Safe URL State:** Dataset mode, active filters, search query, focus mode, and open job drawer (`?job=WRD-128`) sync to validated URL query parameters so page refreshes never lose context, while default `/` stays completely clean.
- **Clean Responsive Details:** No visible scrollbars cluttering the Team Load strip, desktop wraps all 7 owner pills cleanly, and mobile (`375px`) adapts into two-row triage cards with zero horizontal overflow.

---

## 5. How I Used Antigravity AI Agents (Human-Guided Step-by-Step)

Instead of asking AI to generate a whole app in one shot, I treated **Antigravity** as a pair programmer while I acted as **product controller, UX reviewer, and mentor** at every step:

1. **Product Alignment Before Code:** First, we analyzed the starter code and dataset together and independently derived the **3 10-AM questions**. Only after agreeing on the exact questions and UX cuts did we start setting up the repo.
2. **Enforcing Step-by-Step Atomic Pacing:** Whenever the agent tried to jump ahead across multiple milestones at once, I paused it and enforced strict single-step commits—reviewing architecture, readability, and reusability before every `git commit`:
   - `2de6fea` — Migrated the template repo cleanly to React + Vite + strict TypeScript (`pnpm`), keeping root `data/` as the single source of truth via a custom Vite plugin.
   - `16b6ded` — Built centralized editorial Light/Dark CSS tokens and the responsive workspace shell; during review, caught and fixed a mobile off-screen keyboard-focus bug and improved screen-reader labels.
   - `9af0bf3` — Built the pure triage sorting engine (`triage.ts`), clickable KPI strip, and semantic status badges; caught and fixed a tablet grid overflow edge case.
   - `337284d` — Wired multi-facet search/filters, the Team Load strip, and the accessible `JobDetailDrawer` with keyboard focus restoration.
   - `9c61dcf` — Added dual empty states and 5× overloaded pagination. When I tested a page refresh and noticed state resetting inconsistently, I guided the agent to introduce validated **URL query state** only for genuinely persistent view state (`useWorkspaceUrlState`).
   - `6f8883c` — Spotted a clunky native horizontal scrollbar under Team Load in my own UI check, and directed the agent to hide scrollbars cleanly, wrap desktop owner pills, add a top-right-to-bottom-left theme sweep, and consolidate duplicate date helpers.
3. **Browser Subagent QA & Skills Guardrails:** Used `.agents/skills` engineering checklists (`oxlint` zero warnings, strict `tsc -b`, GPU-only `transform`/`opacity` motion, `prefers-reduced-motion`) and Antigravity's browser subagent to verify desktop (`1280×800`) and mobile (`375×812`) views, page reloads, and zero console errors.

---

## 6. Why Vite + React, TypeScript & `pnpm`?

Instead of editing the starter's single HTML/script setup directly, I upgraded the toolchain to match how modern production frontend teams ship maintainable UI:

1. **Why Vite + React instead of plain HTML, CSS, and JavaScript?**
   - **Component isolation & state sync:** The redesigned screen coordinates a live KPI strip, multi-facet filters, owner workload pills, URL query persistence, 3 dataset modes (`Normal`, `Empty`, `Overloaded 5×`), and an accessible detail drawer. In plain DOM-manipulation JS, keeping those views synchronized quickly degrades into fragile imperative `querySelector` updates; React's declarative components keep every view derived from one source of truth.
   - **Scoped styling & fast production bundling:** Vite gives sub-second HMR during development, CSS Modules (`*.module.css`) prevent style leakage across components without runtime CSS-in-JS overhead, and `vite build` outputs a minified, hashed production bundle ready for Vercel/Netlify/GitHub Pages.

2. **Why TypeScript instead of JavaScript?**
   - **Strict domain contracts:** The workspace relies on union statuses (`to_do`, `in_progress`, `client_review`, `blocked`, `done`), priorities, ISO due dates, dataset modes, and URL query parsing. With strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), invalid status mappings, nullable lookup lookups (`Record<string, Person>`), or broken triage props fail at compile time (`tsc -b`) instead of failing silently in the browser.
   - **Safer refactoring:** Splitting pure business logic (`triage.ts`, `filters.ts`, `urlState.ts`) from UI components stays self-documenting and refactor-safe for any reviewer reading the codebase.

3. **Why `pnpm` instead of `npm`?**
   - **Speed & disk efficiency:** `pnpm` uses a content-addressable store with hard links, avoiding duplicate `node_modules` copies and running installs significantly faster.
   - **Strict dependency resolution:** Unlike `npm`'s flat hoisting, `pnpm` blocks accidental phantom imports (using packages not declared in `package.json`), keeping the build clean and reproducible.

---

## 7. Project Structure & Running Locally

```text
src/
├── App.tsx & App.module.css         # Top-level workspace composition
├── components/
│   ├── EmptyState/                  # Workspace-empty vs filtered-empty states
│   ├── FilterBar/                   # Search ('/'), selects, Team Load strip, chips
│   ├── JobDetailDrawer/             # Slide-over (desktop) / bottom sheet (mobile)
│   ├── Sidebar/                     # Live stage + client risk navigation
│   ├── StatusBadge/                 # Distinct semantic status & priority pills
│   ├── TopBar/                      # Standup date, 3-state switcher, theme toggle
│   ├── TriageStrip/                 # 5-second clickable KPI summary cards
│   ├── WorkList/                    # Urgency buckets, progressive load, accessible rows
│   └── icons/                       # Zero-dependency inline SVGs
├── hooks/
│   ├── useStudioData.ts             # Data fetch + abort cleanup + 3-state builder
│   ├── useTheme.ts                  # Theme persistence, cross-tab sync, View Transition
│   └── useWorkspaceUrlState.ts      # Refresh-safe URL query state
├── styles/                          # Editorial CSS variables & base resets
├── types/                           # Strict TypeScript domain models
└── utils/                           # Pure date, triage, filter, URL & summary logic
```

### Commands (`pnpm`)

```bash
pnpm install      # Install dependencies
pnpm dev          # Start local dev server (http://localhost:5173)
pnpm lint         # Run oxlint (0 warnings, 0 errors)
pnpm build        # Type-check with tsc -b and build dist/ (including dist/data/)
pnpm preview      # Preview production build locally (run Lighthouse audits here, not on dev)
```
