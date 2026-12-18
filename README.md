# OS Lab — CPU Scheduling Simulator

**OS Lab** is an interactive, client-side educational web application for learning Operating Systems concepts through deterministic simulation, visualization, and experimentation.

Release **V1** focuses on the **CPU Scheduling** module.

---

## Features

- **Five CPU Scheduling Algorithms**
  - **FCFS** — First Come First Served (Non-Preemptive)
  - **SPN** — Shortest Process Next / Non-Preemptive SJF (Non-Preemptive)
  - **HRRN** — Highest Response Ratio Next (Non-Preemptive, exact ratio comparison)
  - **RR** — Round Robin with configurable Time Quantum (Preemptive)
  - **SRTF** — Shortest Remaining Time First (Preemptive)
- **Full & Step-by-Step Simulation**
  - Deterministic discrete-event simulation engine with reversible step history
  - Play, Pause, Next Step, Previous Step, Reset, Step Scrubber, and Playback Speed (`0.5x`, `1x`, `2x`, `4x`)
  - Scheduling decision explanations at every step
  - Optional configurable **Context Switch Overhead**
- **Interactive Visualizations**
  - Custom SVG **Gantt Chart** with Idle and Context Switch patterns, proportional timing, horizontal scrolling, and segment inspection
  - Synchronized **CPU & Ready Queue** and **Process State Board** (`New`, `Ready`, `Running`, `Completed`)
  - Chronological **Event Log**
- **Performance Analysis & Comparison**
  - Process-level metrics: Completion Time (`CT`), Turnaround Time (`TAT`), Waiting Time (`WT`), Response Time (`RT`)
  - System-level metrics: Average `WT`, Average `TAT`, Average `RT`, CPU Utilization, Throughput, Context Switch Count
  - Side-by-side **Algorithm Comparison** across all five algorithms with Recharts bar charts and individual Gantt Chart inspection
- **Dataset Management & Educational Content**
  - Manual process creation, inline editing, deletion, and input validation
  - Configurable **Random Dataset Generator**
  - **7 Preset Learning Scenarios** (Basic Scheduling, Convoy Effect, Short vs Long Jobs, Different Arrival Times, Preemption, Time Quantum Impact, Context Switch Overhead)
  - Built-in **Algorithm Reference** with formulas, advantages, and limitations
- **Export**
  - **CSV** export of configuration, process metrics, system summary, and timeline segments
  - **PNG** export of the Gantt Chart

---

## Tech Stack

- **React 19** + **TypeScript** (strict mode) + **Vite**
- **Tailwind CSS v4**
- **Zustand** (application state)
- **Recharts** (metric comparison charts) + **Custom SVG** (Gantt Chart)
- **Vitest** + **React Testing Library** (unit & integration tests)
- **Playwright** (end-to-end tests)

---

## Architecture

The simulation engine (`src/core/`) is completely decoupled from React, Zustand, and browser DOM APIs:

```text
src/
├── app/                   # App entry and route definitions
├── components/            # Layout shell and reusable UI primitives
├── core/
│   ├── datasets/          # Seeded random dataset generator
│   ├── export/            # CSV and Gantt PNG exporters
│   ├── metrics/           # Pure process & system metrics calculations
│   ├── scheduling/
│   │   ├── algorithms/    # Independent FCFS, SPN, HRRN, RR, SRTF policies
│   │   ├── engine/        # Shared deterministic kernel, navigator, comparison
│   │   └── types/         # Centralized domain contracts and color palette
│   └── validation/        # Pure input and config validators
├── data/
│   ├── presets/           # 7 educational preset scenarios
│   └── references/        # Algorithm reference documentation
├── features/scheduling/   # Zustand store, pages, and visualization components
└── styles/                # Centralized dark-theme design tokens
```

---

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Install & Run

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Run TypeScript check and build production bundle |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit and integration test suite |
| `npm run test:e2e` | Run Playwright end-to-end tests |

---

## Project Documentation

- [PRD.md](./PRD.md) — Product requirements and approved scheduling decisions (`D-01`–`D-09`)
- [DESIGN.md](./DESIGN.md) — Visual identity, dark theme tokens, and UI/UX guidelines
- [GEMINI.md](./GEMINI.md) — Engineering and architectural rules
- [TASKS.md](./TASKS.md) — Implementation roadmap and completion checklist (33 / 33 complete)
