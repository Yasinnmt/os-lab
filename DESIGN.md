# OS Lab — UI/UX Design System

**Version:** 1.0  
**Status:** Recommended Design Specification  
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

Contains:

- OS Lab logo / wordmark.
- Dashboard.
- CPU Scheduling.
- Algorithm Comparison.
- Learning Scenarios.
- Algorithm Reference.

Sidebar should be compact and unobtrusive.

### Main Content

Contains:

- Page title.
- Page description where relevant.
- Main interactive content.
- Supporting panels.

### Header

A compact header may contain:

- Current page context.
- Relevant global actions.
- Theme controls only if theme switching is approved.

Avoid adding unnecessary profile or account controls because authentication is outside V1.

## 7.2 Dashboard Layout

The dashboard should provide:

- Product introduction.
- Quick access to CPU Scheduling Lab.
- Overview of supported algorithms.
- Entry point to learning scenarios.
- Entry point to algorithm references.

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

OS Lab should look and behave like a professional technical learning workspace.

The visual experience should communicate:

- Precision.
- Simplicity.
- Technical depth.
- Educational clarity.
- Reliability.

The CPU Scheduling Lab is the primary experience.

The Gantt Chart, Ready Queue, simulation controls, and performance analysis must receive the most attention during implementation.

Do not sacrifice usability or algorithmic clarity for visual effects.

---

# 22. Design Decisions Summary

| Decision | Status |
|---|---|
| Professional and minimal style | Approved |
| English interface | Approved |
| Dark-first design | Recommended |
| Exact color palette | Recommended |
| Inter typography | Recommended |
| JetBrains Mono for technical data | Recommended |
| 4px spacing system | Recommended |
| Sidebar navigation | Recommended |
| Custom SVG Gantt Chart | Approved |
| Recharts for metrics | Approved |
| Lucide icons | Recommended |
| Light theme | Needs Decision |
| Animation timing | Recommended |
| Responsive desktop/mobile | Approved |