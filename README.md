# All work — 10:00 AM Studio Triage Redesign

A redesigned **All work** screen for Wyrd Media Labs built with **React, TypeScript, Vite, CSS Modules, and `pnpm`**, reading the live JSON files from [`data/`](data/).

---

## 1. The 3 Questions at 10:00 AM

When someone on the production team opens **All work** at 10:00 AM, they need answers in **under 5 seconds**:

1. **What needs immediate action right now?**  
   What is already overdue (`10` items in the baseline dataset), blocked (`4`), due today (`5`), or urgent — surfaced at the top without scanning 50 rows.
2. **Where is work stuck internally vs. waiting on clients?**  
   Separating **Blocked** jobs (internal/dependency stops) from **Client review** jobs (external sign-off, including overdue reviews that need chasing).
3. **What is on my plate, and who or which client is overloaded?**  
   Seeing individual active load + late/blocked risk across the 7 team members and 5 clients at a glance, with 1-click isolation.

---

## 2. What Was Removed, Grouped, Moved — and Why

| Change | What changed | Why (tied to user need) |
|---|---|---|
| **Reordered** | Replaced `WRD-101…150` ID order with **Needs attention now** → **Active & upcoming** → **Completed** (collapsed by default). | ID order buried overdue/blocked work (`WRD-128`, `WRD-146`) in the middle of the list and mixed `9` completed rows into morning triage. |
| **Fixed status collisions** | Gave `Blocked` (crimson octagon), `Client review` (indigo eye), `In progress` (amber diamond), `To do`, and `Done` distinct shapes + tints, and muted `URGENT` tags on `Done` items. | The starter CSS gave `blocked`, `in_progress`, and `client_review` the exact same amber diamond, and showed loud red `URGENT` labels on finished work. |
| **Removed / folded redundancy** | Removed the standalone `Brand` column when the brand name is already in the title (`50/50` items), folded `WRD-xxx` ID & `Type` into a quiet sub-line, and cut dead `#` sidebar links (`Admin`, `Hiring`). | Frees horizontal scan space on laptop and phone so the **Job Title** and **Relative Due (`4d overdue`, `Due today`)** anchor the eye immediately. |
| **Hidden behind a click (zero data loss)** | Added a keyboard-accessible **Job Detail Drawer** (slide-over on desktop, bottom sheet on mobile) showing full `ID`, `Client`, `Brand`, `Type`, `Stage`, exact `Due` date, diagnostic alert, and resolved `Owner` cards. | Keeps the primary list scannable while preserving every piece of metadata one click away. |
| **Grouped & wired navigation** | Wired sidebar `Shoots`, `Post`, `Deliveries` and `Clients` (with live active + risk badges) to real filters, plus a **Team Load** owner strip resolved from `people-and-clients.json`. | Turns cryptic initials (`MK · AK`) and static sidebar links into instant answers for Q2 and Q3. |

---

## 3. States, Themes & Responsiveness

- **Three data states** switchable in the top bar without editing JSON: **Normal (50)**, **Empty (0)**, and **5× Load (250)** (deterministic campaign batches with unique IDs).
- **Dual empty states:** Distinguishes an empty workspace (with `"Load normal data"` CTA) from a zero-match filter state (with `"Reset all filters"` CTA).
- **5× Overloaded resilience:** Progressive per-section expansion (`25` initial items + `"Show more / Show all"`) and a 1-click **"Focus attention only"** toggle keep 250-item triage fast.
- **Themes, persistence & viewports:** Warm paper light and warm studio charcoal dark themes (`prefers-color-scheme` + `localStorage`), URL-synced view/filter/dataset state (survives refresh cleanly), tested on desktop and mobile (`375px` two-row cards, drawer navigation, bottom-sheet job inspector).

---

## 4. How AI Tools Were Used

I used an AI coding assistant as an engineering and UX sparring partner:
- Audited the starter dataset and CSS/JS to quantify overdue, blocked, and redundant-column patterns.
- Iterated step-by-step from strict TypeScript data modeling to design tokens, triage sorting rules, accessibility (keyboard focus restoration, dialog semantics, reduced motion), and responsive layout checks, reviewing and verifying each stage via `oxlint`, `tsc -b`, and browser inspection.

---

## 5. Run Locally

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm lint     # oxlint
pnpm build    # tsc -b && vite build (copies data/ into dist/data/)
pnpm preview
```

Data lives in [`data/work-items.json`](data/work-items.json) and [`data/people-and-clients.json`](data/people-and-clients.json) and is served directly by Vite in dev, preview, and static production builds.
