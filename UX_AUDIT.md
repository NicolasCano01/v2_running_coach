# Running Coach Pro — Forensic UI/UX Audit

**Audited app:** `running-coach-pro.vercel.app` (React SPA) + local `v2` build  
**Date:** 2026-05-02  
**Standard:** Nielsen's 10 Usability Heuristics (H1–H10); WCAG 2.1 AA

---

## Phase 1 — Visual Identity & Athletic Aesthetic

### 1.1 Color Grammar

| Token | Used for | Issue |
|---|---|---|
| `blue-500/600` | Nav active state, primary CTA | Consistent ✓ |
| `emerald-500/600` | ✓ Logged state AND "Log Session" CTA | **Color collision** — success state shares color with primary action |
| `amber-500` | Coach's Tip, warnings | Overloaded — appears for both neutral tips and error warnings |
| `rose-500` | ✗ Missed, high risk | Appropriate semantic ✓ |
| `text-[10px]` | Zone config detail text | **Sub-minimum** — unreadable on mobile outdoors |

**Local repo additional issue:** Three competing primary-action colors — `blue-600` (View Dashboard), `slate-800` (Log Training), `emerald-600` (Log Session button) — no consistent color grammar for primary actions.

**Verdict:** The deployed app's dark navy (`#0a0f1a`) base and monospace `Space Mono` for metric values read as premium/athletic. Issues appear at depth with the overloaded color tokens.

### 1.2 Typography

- `DM Sans` body + `Space Mono` numeric values: strong visual separation between labels and data. ✓
- `text-[10px]` for zone configuration detail: **below 12px minimum for outdoor mobile legibility.** Fix: minimum `text-xs` (12px).
- Local repo stat card labels use `text-xs uppercase tracking-wider` — appropriate for data cards but the font size becomes marginal on mobile with 3 stacked single-column cards.

### 1.3 Icon Consistency

- **Deployed app:** Lucide icons throughout — consistent stroke weight and style. ✓
- **Local repo hero icon:** ECG/heartrate waveform. This is medical iconography, not athletic/running. A running figure is the correct semantic icon for a running coach app.
- **Local repo animation:** `animate-bounce` on the hero icon is infantilizing for a "Pro" product. Premium athletic brands use static or opacity-only animations.

**Fix applied:** Replaced bounce animation with a static running-figure icon. Updated footer.

---

## Phase 2 — Cognitive Load Analysis

### 2.1 Analytics Page — 9 Panels, 1 Scroll

The analytics page renders all of the following simultaneously on load:

1. ACWR "Injury Risk" badge with "0.8–1.3 optimal"
2. Race Predictions (10K / Half / Full) — 3 sub-values
3. Z2 Pace Evolution chart + trend indicator
4. Training Trajectory — Planned vs Actual
5. Training Load — CTL / ATL / TSB
6. Weekly Distance chart
7. Pace vs Heart Rate chart + 3 branch trend states
8. HR Zone Distribution
9. Weekly Training Stress

**H8 (Aesthetic and minimalist design):** Every panel after the first 3 suffers from attention collapse. A fatigued post-run user will not process 9 distinct charts.

**Proposed simplification:**
- Surface 3 primary KPI cards at top: ACWR status (traffic-light badge), Weekly km, Avg Run Pace.
- Collapse remaining 6 charts into an accordion: "Detailed Analytics ↓" — expanded by default on desktop, collapsed on mobile.

#### Jargon Audit

| Label | Problem | Plain-English replacement |
|---|---|---|
| `ACWR` | Requires knowledge of Acute:Chronic Workload Ratio | "Injury Risk" with traffic-light badge |
| `CTL / ATL / TSB` | Cycling power-meter terminology | "Fitness / Fatigue / Form" |
| `Z2 Pace Evolution` | Requires knowing training zones are configured | "Aerobic Pace Trend" |
| `0.8–1.3 optimal` | Threshold with no visual indicator | Green/Amber/Red zone indicator |

### 2.2 Session Log Form — 13 Fields (deployed app)

Post-run form field count: **13**. Industry standard for quick-log (Garmin, Strava): **3–5 required + optional advanced**.

| Field | Keep / Remove / Auto |
|---|---|
| Session Type | Keep — required |
| Date | Keep — required |
| Distance (km) | Keep — required |
| Duration (min) | Keep — required |
| RPE (1–10) | Keep — required |
| Avg HR | Move to "Advanced +" section |
| Max HR | Move to "Advanced +" section |
| Avg Pace | **Auto-calculate** from distance + duration |
| Z2 Pace (min/km) | **Auto-calculate** from HR zones — never manual |
| Phase | **Auto-populate** from training plan calendar — read-only display |
| Route Type | Move to "Advanced +" section |
| Notes | Move to "Advanced +" section |
| Hours | **Duplicate of Duration** — remove |

**Proposed form:** 5 required fields at top + collapsible "Advanced +" section.

### 2.3 SmartCoach Page

**AI model selector (Gemini 2.5 / Llama 3.3):** Infrastructure detail exposed to user. A runner cannot make a meaningful choice between LLMs. This creates decision burden with zero user value (H6: Recognition over recall). **Fix:** Remove model selector. Silently use best available. Show only "AI Coach" branding.

**"REVIEW → ANALYSE → ADJUST → ACTION" header tag:** Developer/product framework label, not a coaching instruction. A runner gains no actionable insight from this text. **Fix:** Replace with context-specific weekly summary: e.g., "Week 3 of Base phase — 4 sessions planned."

### 2.4 Settings Page — Backend Infrastructure Exposed

The Settings > About section currently displays:

> Backend: Firebase (Firestore + Auth)  
> Firebase Security Rules protect data access  
> Garmin proxy via Cloudflare Worker (no credentials exposed)  
> All API keys stored in environment variables (.env)

**This is a developer README, not user-facing content.** It violates H8 (minimalist design) and creates unnecessary attack-surface awareness without providing any user value.

**Fix:** Replace About section with: App version, last sync timestamp, support link. Remove all infrastructure details.

### 2.5 Local Repo — Avg Pace Data Error

The "Avg Pace" stat card calculates pace across **all activity types**: Run + Futsal + Pedicab. Pace (min/km) is meaningless when averaged across a field sport (Futsal) and transport activity (Pedicab).

**Fix applied:** Stat card relabelled "Avg Run Pace". Calculation scoped to `type === 'Run'` sessions only.

### 2.6 Local Repo — RPE Semantic Color Inversion

RPE value always rendered in `text-emerald-400` (green) regardless of value. A 9/10 RPE (maximum effort) displays green — semantically "good" — when it should communicate high stress.

**Fix applied:**
- RPE 1–3 → `text-emerald-400` (easy/green)
- RPE 4–6 → `text-amber-400` (moderate/amber)
- RPE 7–10 → `text-rose-400` (hard/red)

---

## Phase 3 — Navigation Flow

### 3.1 Bottom Navigation Order (deployed)

| Position | Current | Problem | Proposed |
|---|---|---|---|
| 1 | Analytics | Empty for new users with no data | Coach |
| 2 | History | Second-most-used action | History |
| 3 | Coach | Primary value proposition buried | Analytics |
| 4 | Settings | Appropriate ✓ | Settings |

For a product named "Running Coach Pro," the AI Coach is the core differentiator. It should be the first tab. Analytics is only valuable after sufficient data exists — it is a lagging indicator.

### 3.2 Dead Ends

| Location | Dead end | Fix |
|---|---|---|
| Coach page (no config) | "Set up your profile first. Go to Setup." — text only, no button | Add single "Go to Setup →" button tapping directly to the setup drawer |
| Analytics (data blocked) | "Data blocked by browser extension" — technical error | Replace with "Unable to load your data — try disabling content blockers" |
| Local repo: index.html via "RCP" logo | Nav bar disappears — user stranded | Add nav bar to index.html OR change "RCP" logo link to `AnalyticsPanel.html` |

### 3.3 Local Repo — `location.reload()` on every CRUD

Every add and delete operation triggers a full page reload. On a long session list, scroll position resets to top on every interaction. This violates H1 (Visibility of system status) — the user loses their place without feedback.

**Preferred fix:** DOM-only re-render (`renderHistory()` call) instead of `location.reload()`. Not implemented in this pass to avoid scope creep, but flagged for the next sprint.

---

## Phase 4 — Mobile Parity

### 4.1 Critical: `user-scalable=no` (deployed)

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
```

**WCAG 1.4.4 violation.** Pinch-to-zoom is disabled. Users with low vision cannot access any content. This should be removed unconditionally.

**Fix:** Remove `maximum-scale=1.0, user-scalable=no`. Use only `width=device-width, initial-scale=1.0`.

### 4.2 Touch Target Sizing

Local repo delete button: `p-2` padding around 18×18px icon = ~34px touch area. Apple HIG and Material Design both require 44px minimum. On a session list, a 34px delete target adjacent to session data increases accidental deletion risk.

**Fix applied:** Delete button padding changed from `p-2` to `p-3` (~46px touch area).

### 4.3 13-Field Form on 390px Screen

At minimum 44px per input + label, a 13-field form requires ~630px of scrollable height — more than 1.5 full screens on a standard phone. A fatigued post-run user will abandon this.

**Fix:** Collapse to 5 required fields with "Advanced +" expansion (see §2.2 above).

### 4.4 Sub-Minimum Text Sizes

`text-[10px]` (10px) appears for zone configuration detail. At arm's length outdoors, 10px is below the legibility threshold. Minimum: `text-xs` (12px) for supplemental labels, `text-sm` (14px) for all interactive labels.

### 4.5 Chart Compression

Nine charts stacked vertically on a 390px viewport compresses x-axis date labels to overlap on bar charts. Charts need either a minimum width with horizontal scroll, or the accordion collapse approach from §2.1.

---

## Complexity Reduction Table

| # | Panel | Complicated Element | Proposed Simplified Solution | Heuristic |
|---|---|---|---|---|
| 1 | Analytics | 9 charts on one scroll | Collapse to 3 KPI cards + "Detailed Analytics ↓" accordion | H8 |
| 2 | Analytics | `CTL / ATL / TSB` labels | Rename: "Fitness / Fatigue / Form" + tooltip for technical detail | H7 |
| 3 | Analytics | `ACWR` with "0.8–1.3 optimal" | Single traffic-light badge: "Load Safe" / "Monitor Load" / "Reduce Volume" | H6 |
| 4 | Analytics | `Z2 Pace Evolution` | Rename: "Aerobic Pace Trend" | H2 |
| 5 | Session Log | 13 form fields | 5 required fields + collapsible "Advanced +" section | H8 |
| 6 | Session Log | `Phase` manual entry | Auto-populate from training plan — read-only, not editable | H5 |
| 7 | Session Log | `Z2 Pace` manual entry | Auto-calculate from HR zones — remove from form | H5 |
| 8 | Session Log | `Hours` field | Remove — duplicate of Duration (min) | H8 |
| 9 | SmartCoach | Gemini 2.5 / Llama 3.3 selector | Remove model selector — silently use best available | H8 |
| 10 | SmartCoach | "REVIEW → ANALYSE → ADJUST → ACTION" | Replace with: "Week N of [Phase] — N sessions planned" | H2 |
| 11 | Settings | Firebase/Cloudflare/env details | Remove from UI — move to developer README | H8 |
| 12 | Settings | Race Priority A/B/C no explanation | Add inline tooltip: "A = peak priority, B = target finish, C = training race" | H6 |
| 13 | Navigation | Coach at position 3 of 4 | Reorder: Coach → History → Analytics → Settings | H1 |
| 14 | Navigation | Coach empty state (text-only) | Add "Go to Setup →" tappable button | H3 |
| 15 | History (local) | Avg Pace includes all activity types | ✅ Fixed: scoped to Run sessions only, labelled "Avg Run Pace" | H2 |
| 16 | History (local) | RPE always emerald/green | ✅ Fixed: 1–3 green, 4–6 amber, 7–10 red | H2 |
| 17 | History (local) | Delete with no confirmation | ✅ Fixed: `confirm()` dialog before delete | H5 |
| 18 | History (local) | 34px delete touch target | ✅ Fixed: increased to ~46px (`p-3`) | WCAG 2.5.5 |
| 19 | Landing (local) | Medical ECG hero icon | ✅ Fixed: replaced with running-figure icon | H2 |
| 20 | Landing (local) | `animate-bounce` on hero icon | ✅ Fixed: removed bounce — static icon | H8 |
| 21 | Landing (local) | "Local Storage Version." footer | ✅ Fixed: removed tech-detail from footer | H8 |
| 22 | Analytics (local) | "Recent Volume" chart title | ✅ Fixed: renamed to "Last 7 Sessions" (accurate) | H2 |
| 23 | Mobile (deployed) | `user-scalable=no` in viewport | Remove `maximum-scale` + `user-scalable` attributes | WCAG 1.4.4 |
| 24 | Mobile (deployed) | `text-[10px]` zone detail text | Increase to minimum `text-xs` (12px) | H7 |

**Items marked ✅ Fixed are implemented in this commit (local v2 repo).  
Items without ✅ are recommendations for the deployed React app.**
