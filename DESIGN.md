# OS Lab — UI/UX Design System

**Version:** 2.0  
**Status:** Approved Multi-Module Design Specification  
**Product:** OS Lab  
**Interface Language:** English  
**Design Direction:** Professional, Minimal, Technical, Educational

---

# 1. Design Philosophy

## 1.1 Design Vision

OS Lab should feel like a modern technical learning environment rather than a generic educational website or an ordinary SaaS dashboard.

The interface must prioritize clarity, information hierarchy, and the visualization of complex technical concepts.

The design should help students focus on understanding scheduling behavior without unnecessary visual distractions.

## 1.2 Core Design Principles

### 1. Clarity Over Decoration

Every interface element must serve a purpose.

Avoid excessive gradients, decorative illustrations, unnecessary borders, and visual effects that compete with simulation data.

### 2. Information Hierarchy

Important information must be immediately recognizable.

Examples:

- Current simulation time.
- Running process.
- Ready Queue.
- Gantt Chart.
- Performance metrics.
- Scheduling decisions.

### 3. Consistency

All pages must share:

- Typography.
- Color tokens.
- Spacing.
- Border radii.
- Component behavior.
- Interaction patterns.

### 4. Technical Character

The interface should communicate precision and technical competence.

Use structured layouts, clear numerical displays, timeline visualizations, and restrained visual styling.

### 5. Educational Usability

The interface must support exploration.

Students should be able to experiment without losing context or becoming confused by the available controls.

---

# 2. Visual Direction

## 2.1 Recommended Visual Style

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

**Style:** Modern Technical Workspace

Reference characteristics:

- Dark-first interface.
- Neutral backgrounds.
- Subtle surface separation.
- Clean typography.
- Restrained accent colors.
- Structured information panels.
- High-quality charts and timelines.
- Minimal shadows.
- Subtle transitions.

The application should feel closer to a professional developer tool or analytical workspace than a conventional LMS.

## 2.2 Visual References

Use these visual directions as inspiration, not as templates to copy:

- Linear: Clean interface and restrained visual hierarchy.
- Vercel: Minimal layouts and strong typography.
- Raycast: Technical workspace aesthetics.
- Modern analytics dashboards: Clear data visualization.

Do not reproduce another product's exact interface.

## 2.3 Avoid

- Excessive glassmorphism.
- Strong neon colors everywhere.
- Excessive gradients.
- Large decorative hero illustrations.
- Unnecessary floating elements.
- Excessive rounded cards.
- Generic AI-generated dashboard layouts.
- Random color assignments.
- Excessive animations.

---

# 3. Color Palette

All values in this section are:

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

## 3.1 Dark Theme

Dark mode is the recommended default.

| Token | HEX | Purpose |
|---|---|---|
| Background | #09090B | Main obsidian application background |
| Surface | #111116 | Main panels |
| Surface Elevated | #181820 | Elevated containers |
| Surface Hover | #21212C | Hovered surfaces |
| Border | rgba(255,255,255,0.09) | Standard hairline borders |
| Border Subtle | rgba(255,255,255,0.055) | Low-emphasis borders |
| Text Primary | #F4F4F6 | Primary text |
| Text Secondary | #A1A1AA | Secondary text |
| Text Muted | #71717A | Supporting information |
| Accent | #818CF8 / #6366F1 | Electric Indigo primary accent |
| Accent Secondary | #22D3EE | Vivid Cyan secondary highlight |
| Success | #34D399 | Success states |
| Warning | #FBBF24 | Warning states |
| Danger | #FB7185 | Error states |
| Info | #22D3EE | Informational states |

## 3.2 Light Theme

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

A light theme is optional and may be implemented only if it can be supported without compromising the MVP.

| Token | HEX | Purpose |
|---|---|---|
| Background | #F7F9FC | Main background |
| Surface | #FFFFFF | Main panels |
| Surface Elevated | #FFFFFF | Elevated surfaces |
| Surface Hover | #F1F5F9 | Hovered surfaces |
| Border | #E2E8F0 | Standard borders |
| Text Primary | #172033 | Primary text |
| Text Secondary | #526174 | Secondary text |
| Text Muted | #8492A6 | Supporting information |
| Accent | #2563EB | Primary accent |
| Success | #059669 | Success |
| Warning | #D97706 | Warning |
| Danger | #DC2626 | Error |

Do not implement theme switching until explicitly included in the approved scope.

## 3.3 Semantic Color Usage

Use semantic tokens rather than hardcoding colors inside components.

Examples:

- Primary actions: Accent.
- Successful completion: Success.
- Invalid input: Danger.
- Configuration warnings: Warning.
- Informational explanations: Info.

Color must not be the only indicator of meaning.

---

# 4. Process Color System

Processes need distinct colors in the Gantt Chart and other visualizations.

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Use a predefined, reusable process palette.

| Process | HEX |
|---|---|
| P1 | #818CF8 |
| P2 | #22D3EE |
| P3 | #34D399 |
| P4 | #FBBF24 |
| P5 | #F472B6 |
| P6 | #C084FC |
| P7 | #FB923C |
| P8 | #38BDF8 |

Rules:

1. Each process must retain its color throughout a simulation.
2. The same process must use the same color across algorithm comparisons.
3. Colors must remain distinguishable against the chart background.
4. Additional processes should reuse the palette deterministically.
5. Do not assign colors randomly on every render.

### Special Timeline Colors

| Segment | Color |
|---|---|
| CPU Idle | #334155 |
| Context Switch | #64748B |
| Running Process Highlight | Process color with emphasis |

Process labels must remain readable regardless of background color.

---

# 5. Typography System

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

## 5.1 Font Families

Primary:

**Inter**

Fallback:

system-ui, sans-serif

Monospaced:

**JetBrains Mono**

Fallback:

monospace

Use a monospaced font for:

- PID labels.
- Numerical metrics where alignment matters.
- Timeline values.
- Simulation timestamps.
- Technical identifiers.

Do not use monospace for ordinary explanatory text.

## 5.2 Typography Scale

| Token | Size | Weight | Usage |
|---|---:|---:|---|
| Display | 32px | 700 | Main dashboard heading |
| H1 | 28px | 700 | Page title |
| H2 | 22px | 600 | Major sections |
| H3 | 18px | 600 | Card headings |
| H4 | 16px | 600 | Component headings |
| Body Large | 16px | 400 | Important descriptions |
| Body | 14px | 400 | Standard interface text |
| Small | 13px | 400 | Supporting information |
| Caption | 12px | 500 | Labels and metadata |

## 5.3 Typography Rules

- Use consistent heading hierarchy.
- Avoid unnecessary uppercase headings.
- Use appropriate line heights.
- Keep numerical values visually aligned.
- Use tabular numerals for metrics and timeline values.
- Avoid excessively small text.

---

# 6. Spacing System

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Use a consistent 4px-based spacing scale.

| Token | Value |
|---|---:|
| space-1 | 4px |
| space-2 | 8px |
| space-3 | 12px |
| space-4 | 16px |
| space-5 | 20px |
| space-6 | 24px |
| space-8 | 32px |
| space-10 | 40px |
| space-12 | 48px |
| space-16 | 64px |

Rules:

- Prefer multiples of 4.
- Use 16–24px for standard component spacing.
- Use 24–32px between major sections.
- Avoid inconsistent margins.
- Keep dense technical interfaces readable.

---

# 7. Layout Guidelines

## 7.1 Application Layout

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Use a sidebar-based application layout.

### Sidebar

Contains three clean, scannable groups:

- **Header:** OS Lab logo / wordmark (`kernel.oslab.v2`).
- **Overview:**
  - Dashboard (`/`)
- **OS Labs:**
  - CPU Scheduling (`/scheduling`)
  - Memory Management (`/memory`)
  - Deadlock (`/deadlock`)
  - Synchronization (`/synchronization`)
- **Explore & Learn:**
  - Scheduling Comparison (`/comparison`)
  - Learning Scenarios (`/scenarios`)
  - Reference (`/reference`)

Sidebar should remain compact and unobtrusive. Sub-labs inside Memory, Deadlock, and Synchronization use in-page tabs rather than crowding the sidebar.

### Main Content

Contains:

- Page title and concise module description.
- In-page sub-lab tabs where applicable.
- Main interactive workspace and supporting panels.

### Header (Context-Aware)

A compact sticky header contains:

- Current page title and breadcrumb/subtitle.
- **Context-aware status badges** reflecting the currently active module (e.g., Process count & Policy in Scheduling; Algorithm & Frame count in Memory; Safe/Unsafe badge in Deadlock; Problem & Active/Deadlock/Race badge in Synchronization).
- Dark / Light theme toggle.

Avoid adding unnecessary profile or account controls because authentication is outside V2.

## 7.2 Dashboard Layout

The dashboard acts as the **Multi-Module OS Lab Hub**, providing:

- Concise product introduction.
- Four structured **Module Launch Cards** (CPU Scheduling, Memory Management, Deadlock, Process Synchronization) with key algorithm/problem badges and direct launch actions.
- Quick access to Unified Learning Scenarios and Reference Guides.

Do not create artificial analytics or fake user progress statistics.

## 7.3 CPU Scheduling Workspace

This is the primary workspace and should receive the greatest design attention.

Recommended layout:

**Top Section**

- Page title.
- Short description.
- Algorithm selector.
- Simulation mode selector.

**Configuration Section**

- Process dataset.
- Process editor.
- Algorithm-specific parameters.
- Context Switch Overhead.

**Visualization Section**

- Gantt Chart.
- Simulation controls.
- Ready Queue.
- Process State Board.
- Event Log.

**Analysis Section**

- Process metrics table.
- System metrics cards.

Use responsive layouts that preserve the hierarchy of these elements.

## 7.4 Comparison Workspace

Recommended layout:

- Dataset selector.
- Shared simulation configuration.
- Comparison summary.
- Metrics comparison table.
- Metric charts.
- Algorithm-specific Gantt Charts.

The comparison must make it easy to inspect all five algorithms without overwhelming the user.

## 7.5 Learning Scenarios

Display scenarios as structured cards.

Each card should contain:

- Scenario title.
- Short description.
- Learning objective.
- Relevant algorithm context.
- Load Scenario action.

## 7.6 Algorithm Reference

Use a readable educational layout.

Each algorithm page or section should contain:

- Algorithm name.
- Scheduling classification.
- Explanation.
- Selection principle.
- Formula, where applicable.
- Advantages.
- Limitations.

---

# 8. Component Guidelines

## 8.1 General Components

Recommended reusable components:

- Button
- Input
- Select
- Dialog
- Tooltip
- Tabs
- Badge
- Card
- Table
- Separator
- Dropdown Menu

Use shadcn/ui where it provides a suitable primitive.

Do not install additional component libraries.

## 8.2 Process Table

The process table should contain:

- PID.
- Arrival Time.
- Burst Time.
- Color indicator.
- Edit action.
- Delete action.

Requirements:

- Numerical values must be easy to scan.
- Editing must be straightforward.
- Invalid values must be clearly indicated.
- Empty datasets must have a helpful empty state.

## 8.3 Algorithm Selector

Use a clear selection interface.

Each option should communicate:

- Algorithm name.
- Preemptive or non-preemptive classification.
- Short selection principle.

Do not use oversized cards for simple selections.

## 8.4 Metrics Cards

Each metric card should contain:

- Metric name.
- Main numerical value.
- Unit where applicable.
- Optional short explanation.

Avoid decorative charts inside every card.

## 8.5 Event Log

The Event Log should use a compact timeline or structured list.

Each entry should show:

- Simulation timestamp.
- Event type.
- Relevant process.
- Short explanation.

Important events should be visually distinguishable.

---

# 9. Gantt Chart Design

The Gantt Chart is the most important visualization in OS Lab.

Its accuracy and readability take priority over decoration.

## 9.1 Structure

The chart must include:

- Horizontal time axis.
- Execution segments.
- Process labels.
- Start and end times.
- Idle segments.
- Context Switch segments.

## 9.2 Visual Rules

- Use consistent process colors.
- Use subtle segment borders.
- Keep labels centered when space allows.
- Avoid text overflow.
- Provide tooltips for narrow segments.
- Maintain chronological ordering.
- Use proportional segment widths based on duration.

## 9.3 Interactions

Users should be able to:

- Hover over a segment.
- Inspect process information.
- View start and end times.
- Inspect execution duration.

During step-by-step execution:

- Completed segments remain visible.
- The current segment is visually highlighted.
- Future segments are hidden or visually distinguished.
- The chart updates from simulation state.

## 9.4 Timeline Scaling

The chart must adapt to different dataset sizes.

Use:

- Horizontal scrolling when necessary.
- Responsive width.
- Readable time markers.
- Appropriate label density.

Do not compress long simulations until all segments become unreadable.

---

# 9B. V2 Module Visual & Workspace Specifications

All V2 modules strictly reuse the established color palette, typography (`Inter` + `JetBrains Mono` with tabular numerals), 4px spacing scale, card/border tokens, and semantic color conventions from Sections 3–8.

## 9B.1 Memory Management Workspace (`/memory`)

Uses two primary in-page tabs: **Page Replacement** and **Contiguous Allocation** (each with an integrated Comparison view).

### Page Replacement Frame Table Grid

- Horizontal scrollable matrix: columns = reference string steps (`t = 0..N-1`), rows = `Reference`, `Frame 0..K-1`, `Status (Hit / Fault)`, `Evicted`.
- Active step column is highlighted with an Accent border/tint.
- **Hit** cells use `Success` (`#34D399` / `#059669`) subtle tint + `H` badge; **Fault** cells use `Danger` (`#FB7185` / `#DC2626`) subtle tint + `F` badge (never color alone).
- **Clock (Second Chance)** mode displays a compact `R=1` / `R=0` pill next to each resident page and a clear arrow marker for the current **Clock Hand** frame.
- **LFU** mode displays a compact `f=N` frequency badge on each resident page.
- **Belady's Anomaly Chart** (Recharts): Line chart plotting `Frame Count` (X-axis) vs `Page Faults` (Y-axis) for FIFO, LRU, and OPT, with an explicit callout annotation whenever FIFO faults increase with more frames.

### Contiguous Memory Allocation SVG Map

- Horizontal proportional **SVG Memory Bar** spanning `0` to `Total Memory Size` with address ruler ticks below.
- Allocated process blocks use the deterministic **Process Color System** (Section 4) with PID and size labels (and hover tooltips for narrow blocks showing `[start, end)` address bounds).
- Free holes use a muted neutral surface (`#334155` dark / `#E2E8F0` light) with subtle diagonal hatching and `FREE (size)` labels.
- **Compaction** action and **Failed Allocation** banners use `Info` and `Danger` semantic tokens respectively.

## 9B.2 Deadlock Workspace (`/deadlock`)

Uses three in-page tabs: **Banker's Algorithm**, **RAG & Detection**, and **4 Coffman Conditions**.

### Banker's Algorithm Matrices

- Structured tabular grid displaying `Allocation`, `Max`, auto-calculated `Need` (read-only muted surface), and `Available` / `Work` vectors in `JetBrains Mono`.
- During step-by-step Safety execution:
  - Currently evaluated process row is highlighted with `Accent`.
  - Finished processes display a `Success` check badge and appear in the live **Safe Sequence** pill strip (`P1 -> P3 -> P0 ...`).
  - Failed `Need[i] > Work` checks highlight the specific bottleneck resource cell in `Warning` / `Danger`.
- **Resource Request Panel** presents a 3-stage verification checklist (`Request <= Need`, `Request <= Available`, `Tentative Safety Check`) with a clear **Granted** (`Success`) or **Denied / Rolled Back** (`Danger`) verdict banner.

### Resource Allocation Graph (RAG) Interactive SVG

- **Process Nodes:** Circles with PID label and consistent process border/fill accent.
- **Resource Nodes:** Rounded rectangles containing 1–5 small filled/hollow dots indicating total vs allocated instances.
- **Assignment Edge (`R -> P`):** Solid directed arrow.
- **Request Edge (`P -> R`):** Dashed directed arrow.
- **Detection Highlighting:**
  - True **Deadlock** processes and cycle edges highlight in `Danger` (`#FB7185` / `#DC2626`) with a status banner listing deadlocked PIDs.
  - **Cycle without Deadlock** (multi-instance safe cycle) highlights in `Warning` (`#FBBF24`) with an educational explanation of why no deadlock exists.

### Four Coffman Conditions Explorer

- Four structured condition cards (`Mutual Exclusion`, `Hold and Wait`, `No Preemption`, `Circular Wait`), each showing active/broken status badge, a toggle to enable its OS prevention mechanism, and a concise trade-off note.
- Paired with a compact live step-by-step trace of a resource-acquisition scenario that transitions from **Deadlock** (all 4 active) to **Deadlock-Free** when any condition is broken.

## 9B.3 Process Synchronization Workspace (`/synchronization`)

Uses four in-page tabs: **Race Condition**, **Producer-Consumer**, **Readers-Writers**, and **Dining Philosophers**.

### Dual Control Bar (Playback + Manual Interleaving)

- Standard Playback Controls (`Play`, `Pause`, `Previous Step`, `Next Step`, `Reset`, `Speed`) alongside a dedicated **"Manual Thread Stepper"** bar with one action button per thread (`Step T1`, `Step T2`, ...).
- Blocked or Completed threads render disabled stepper buttons with an explicit reason badge (e.g., `Blocked on mutex`).

### Thread Instruction & Synchronization State Panels

- **Thread Cards:** Each thread displays its state badge (`Ready`, `Running`, `Blocked`, `Completed`), local register values (when relevant), and a compact pseudo-instruction list with an arrow/highlight on the current Program Counter (`PC`).
- **Semaphore / Mutex Panel:** Shows each lock/semaphore's integer value or owner and its ordered **FIFO Blocked Queue** as horizontal PID chips.
- **Problem-Specific SVG Diagrams:**
  - **Producer-Consumer:** SVG Circular Buffer with indexed slots, occupied item badges, and `in` / `out` pointer arrows.
  - **Dining Philosophers:** SVG Circular Table with `N` philosopher nodes (color + text badge for `Thinking`, `Hungry`, `Eating`, `Blocked`) and `N` forks positioned between them showing fork ownership.
- **Anomaly Banners:** High-visibility semantic callouts when **Race Condition / Lost Update**, **Mutual Exclusion Violation**, **Deadlock**, or **Starvation** occurs.

---

# 10. Simulation Controls

Controls should be immediately recognizable.

Required controls:

- Play.
- Pause.
- Previous Step.
- Next Step.
- Reset.
- Speed Selector.

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Suggested speed options:

- 0.5x
- 1x
- 2x
- 4x

The speed control changes playback speed only.

It must never change scheduling behavior or simulation results.

Use clear disabled states when an action is unavailable.

For example:

- Previous Step disabled at the initial state.
- Next Step disabled after completion.
- Play disabled when there is no valid simulation.

---

# 11. Buttons and Forms

## 11.1 Buttons

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Primary Button:

- Accent background.
- High-contrast text.
- Medium emphasis.

Secondary Button:

- Surface background.
- Border.
- Primary text.

Ghost Button:

- Transparent background.
- Subtle hover surface.

Destructive Button:

- Danger styling.

Button hierarchy must remain consistent across pages.

## 11.2 Forms

Form requirements:

- Visible labels.
- Appropriate input types.
- Inline validation.
- Clear error messages.
- Consistent spacing.
- Keyboard accessibility.

Numerical fields must reject invalid values appropriately.

Do not rely exclusively on placeholder text for field descriptions.

---

# 12. Cards and Containers

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Use cards for meaningful content grouping.

Suggested properties:

- Background: Surface.
- Border: Border token.
- Padding: 16–24px.
- Radius: 10px.

Avoid placing every small element inside its own card.

Prefer a clear page structure over excessive nested containers.

---

# 13. Border Radius

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

| Element | Radius |
|---|---:|
| Small controls | 6px |
| Buttons | 8px |
| Inputs | 8px |
| Cards | 10px |
| Dialogs | 12px |
| Large panels | 12px |
| Badges | 6px |

Use consistent values.

Avoid excessive pill-shaped components.

---

# 14. Shadows and Elevation

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Dark theme:

- Prefer borders and subtle surface differences over heavy shadows.
- Use restrained shadows for dialogs and floating menus.
- Avoid glowing shadows.

Light theme:

- Use subtle shadows for elevated surfaces.
- Maintain clear separation between cards and background.

Elevation should communicate hierarchy, not decoration.

---

# 15. Iconography

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Use Lucide icons if the selected shadcn/ui setup already includes them.

Rules:

- Use consistent icon sizes.
- Prefer 16px for compact controls.
- Prefer 18–20px for navigation.
- Use icons alongside text when the action is not immediately recognizable.
- Avoid using emoji as interface icons.
- Avoid decorative icon usage.

Do not introduce another icon library.

---

# 16. Animation and Transitions

Animations should help users understand changes in simulation state.

## 16.1 Allowed Animations

- Gantt segment appearance.
- Current process highlighting.
- Ready Queue transitions.
- Button hover and active states.
- Panel transitions.
- Subtle loading indicators.

## 16.2 Timing

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

| Interaction | Duration |
|---|---:|
| Hover | 120ms |
| Button feedback | 120ms |
| Panel transition | 180ms |
| Dialog transition | 180ms |
| Visualization transition | 200–300ms |

## 16.3 Rules

- Prefer subtle animations.
- Avoid unnecessary bouncing.
- Avoid excessive motion.
- Support prefers-reduced-motion.
- Animation must never control simulation logic.
- Simulation must remain usable without animations.

---

# 17. Responsive Design

The application must work on desktop and mobile browsers.

[RECOMMENDED DEFAULT - APPROVE OR EDIT]

Suggested breakpoints:

| Breakpoint | Width |
|---|---:|
| Mobile | < 640px |
| Tablet | 640px–1023px |
| Desktop | 1024px–1279px |
| Wide Desktop | >= 1280px |

## Desktop

- Full sidebar.
- Multi-column workspace.
- Gantt Chart with sufficient horizontal space.
- Metrics arranged in rows.
- Ready Queue and Event Log visible alongside relevant content where space allows.

## Tablet

- Compact navigation.
- Reduced column count.
- Scrollable charts.
- Stacked secondary panels.

## Mobile

- Collapsible navigation.
- Single-column layout.
- Horizontally scrollable Gantt Chart.
- Stacked metrics.
- Accessible simulation controls.
- Compact process table or horizontal scrolling where required.

Do not hide essential simulation information on mobile.

---

# 18. Dark and Light Mode

**Decision (Approved & Implemented):** V1 supports both **Dark Mode** (Obsidian default) and **Light Mode** (Alabaster), switched via the header theme toggle and persisted in `localStorage` using centralized CSS design tokens.

---

# 19. Accessibility

Accessibility is a core requirement.

## Requirements

- Maintain sufficient color contrast.
- Provide keyboard-accessible controls.
- Provide visible focus indicators.
- Use semantic HTML.
- Provide accessible labels.
- Avoid color-only status indicators.
- Support reduced motion.
- Ensure buttons have descriptive accessible names.
- Provide text equivalents for important chart information.

## Gantt Chart Accessibility

Important chart information must also be available through textual representations.

Users should not need to rely exclusively on visual interpretation.

---

# 20. UI Consistency Rules

1. Use centralized design tokens.
2. Never hardcode arbitrary colors in individual components.
3. Use consistent spacing.
4. Maintain typography hierarchy.
5. Reuse established components.
6. Keep button styles consistent.
7. Maintain consistent process colors.
8. Keep numerical formatting consistent.
9. Use consistent empty, loading, and error states.
10. Avoid introducing one-off visual patterns without justification.
11. Follow the same interaction patterns across pages.
12. Prioritize data readability over decoration.

---

# 21. Final Design Direction

OS Lab should look and behave like a professional technical learning workspace across all four Operating Systems domains (CPU Scheduling, Memory Management, Deadlock, and Process Synchronization).

The visual experience should communicate:

- Precision.
- Simplicity.
- Technical depth.
- Educational clarity.
- Reliability.

Custom SVG visualizations (Gantt Chart, Memory Map, Resource Allocation Graph, Circular Buffer, Dining Philosophers Table) and structured tabular views (Frame Table, Banker's Matrices, Metrics Tables) must prioritize accuracy and readability over visual decoration.

Do not sacrifice usability or algorithmic clarity for visual effects.

---

# 22. Design Decisions Summary

| Decision | Status |
|---|---|
| Professional and minimal style | Approved |
| English interface | Approved |
| Dark-first design + Light Mode toggle | Approved |
| Exact color palette (Obsidian & Alabaster) | Approved |
| Inter typography + JetBrains Mono for technical data | Approved |
| 4px spacing system | Approved |
| Modular multi-lab sidebar + context-aware header | Approved (V2) |
| Custom SVG visualizations (Gantt, Memory Map, RAG, Buffer, Philosophers) | Approved (V1/V2) |
| Recharts for statistical & Belady's Anomaly charts | Approved (V1/V2) |
| Lucide icons | Approved |
| Animation timing | Approved |
| Responsive desktop/mobile | Approved |