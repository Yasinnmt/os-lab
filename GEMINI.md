# OS Lab — AI Coding Agent Instructions

**Project:** OS Lab  
**Document Version:** 2.0  
**Target Agent:** Gemini / Antigravity / Compatible AI Coding Agents

---

# 1. Project Context

OS Lab is an interactive educational web application for learning Operating Systems concepts.

**Version 1.0 (Completed)** delivered the **CPU Scheduling** module (FCFS, SPN, HRRN, Round Robin, SRTF).

**Version 2.0 (Active Scope)** expands OS Lab into a multi-module Operating Systems laboratory covering four modules while preserving V1 CPU Scheduling intact:

1. **CPU Scheduling** (V1 — preserved, no breaking changes)
2. **Memory Management** (Page Replacement: FIFO, OPT, LRU, Clock, LFU + Belady's Anomaly; Contiguous Allocation: First Fit, Best Fit, Worst Fit, Next Fit + Coalescing & Compaction)
3. **Deadlock** (Banker's Algorithm Safety & Resource Request; Resource Allocation Graph & Single/Multi-Instance Detection; 4 Coffman Conditions Prevention Explorer)
4. **Process Synchronization** (Critical Section & Race Condition, Producer-Consumer, Readers-Writers, Dining Philosophers — with Deterministic Playback and Manual Thread Interleaving)

The primary engineering priority across all modules is **algorithmic correctness and deterministic simulation behavior**.

Do not prioritize visual effects over algorithmic correctness.

The project must remain modular and maintainable so future Operating Systems modules (V3+) can be added without rewriting existing cores.

## 1.1 Source of Truth

Project documentation has the following responsibilities:

| File | Responsibility |
|---|---|
| PRD.md | Product requirements and behavior |
| GEMINI.md | Development and engineering rules |
| DESIGN.md | Visual identity and UI/UX rules |
| TASKS.md | Implementation roadmap and task status |

When a requirement is ambiguous, consult the relevant documentation.

If the ambiguity is not resolved there, ask for clarification instead of inventing behavior.

---

# 2. Technology Stack

Use the following approved technology stack.

| Technology | Responsibility |
|---|---|
| React | UI framework |
| TypeScript | Application language |
| Vite | Development server and build tool |
| Tailwind CSS | Styling |
| shadcn/ui | Reusable UI primitives |
| Recharts | Metric charts and data visualization |
| SVG | Custom Gantt Chart visualization |
| Zustand | Shared application state |
| Vitest | Unit and integration testing |
| React Testing Library | Component testing |
| Playwright | End-to-end testing |

## 2.1 Technology Rules

- Use TypeScript throughout the application.
- Enable strict TypeScript checking.
- Prefer functional React components.
- Use React hooks appropriately.
- Use Vite for development and production builds.
- Use Tailwind CSS for styling.
- Use shadcn/ui only where appropriate.
- Use Recharts for standard statistical charts.
- Implement Gantt Chart using custom SVG-based components.
- Use Zustand for shared application state.
- Use Vitest for testing pure logic.
- Use React Testing Library for UI behavior tests.
- Use Playwright for critical end-to-end workflows.

Do not introduce additional frameworks or libraries without justification and approval.

Do not introduce a backend or database in V1 or V2.

---

# 3. System Architecture Rules

## 3.1 Architectural Principle

Use a modular, layered architecture.

The simulation engine must be completely independent of the React presentation layer.

The intended architecture:

Presentation Layer
    |
Application Layer
    |
Domain / Simulation Core
    |
Pure Scheduling and Metrics Logic

Shared data contracts connect these layers.

## 3.2 Domain Layer

The Domain Layer contains:

- Process models.
- Scheduling algorithm contracts.
- Simulation state definitions.
- Execution segment definitions.
- Simulation events.
- Scheduling rules.
- Shared domain types.

Domain logic must not depend on:

- React.
- Zustand.
- Browser DOM APIs.
- Visualization libraries.
- UI components.

## 3.3 Scheduling Engine

Every scheduling algorithm must be independently implemented and tested.

Supported algorithms:

1. FCFS
2. SPN
3. HRRN
4. Round Robin
5. SRTF

All algorithms must consume a standardized process dataset and configuration.

All algorithms must produce standardized simulation results.

Do not implement scheduling behavior inside React components.

## 3.4 Simulation Engine

The simulation engine is responsible for:

- Executing scheduling algorithms.
- Managing simulation time.
- Tracking process states.
- Maintaining the Ready Queue.
- Recording execution segments.
- Recording scheduling events.
- Producing deterministic simulation history.
- Supporting step-by-step navigation.

The simulation engine must be independent of animation timing.

Do not use setInterval, requestAnimationFrame, or React rendering cycles as the source of simulation truth.

These mechanisms may control visual playback only.

## 3.5 Metrics Engine

Metrics calculations must be implemented independently of UI components.

The metrics engine must consume standardized simulation results.

It must calculate:

### Process Metrics

- Completion Time.
- Turnaround Time.
- Waiting Time.
- Response Time.

### System Metrics

- Average Waiting Time.
- Average Turnaround Time.
- Average Response Time.
- CPU Utilization.
- Throughput.
- Context Switch Count.

Do not duplicate metric formulas across components.

Do not calculate scheduling metrics directly inside chart components.

## 3.6 Visualization Layer

Visualization components must consume simulation state and results.

They must not implement their own scheduling logic.

Responsibilities include:

- Gantt Chart.
- Ready Queue visualization.
- Process State Board.
- Event Log.
- Performance charts.
- Comparison tables.

All visualizations must represent the same underlying simulation state.

## 3.7 V2 Domain Engines (Memory, Deadlock, Synchronization)

Each V2 module must follow the same strict separation of concerns as V1 CPU Scheduling:

- **Memory Management Engine (`src/core/memory/`):**
  - Pure, deterministic implementations of Page Replacement (FIFO, OPT, LRU, Clock, LFU) and Contiguous Allocation (First Fit, Best Fit, Worst Fit, Next Fit).
  - Belady's Anomaly sweep and multi-algorithm comparison must delegate directly to the pure algorithm functions without duplicating logic.
  - Enforce memory invariants (no overlapping blocks, contiguous address span `[0, totalMemory)`).
- **Deadlock Engine (`src/core/deadlock/`):**
  - Pure, deterministic Banker's Algorithm (Safety check + Resource Request validation/tentative allocation/rollback), RAG Single-Instance Cycle Detection, Multi-Instance Matrix Deadlock Detection, and Coffman Prevention trace generator.
  - Matrix validation must reject invalid states (`Allocation > Max`, negative entries, assignment edges exceeding resource instances).
- **Process Synchronization Engine (`src/core/synchronization/`):**
  - Pure state-transition machine operating on discrete atomic instructions with strict FIFO semaphore/mutex wait queues (`D-16`).
  - Must expose both `stepThread(state, threadId)` (for Manual Thread Interleaving) and `stepNextDeterministic(state, schedulePolicy)` (for Auto/Step Playback), returning an immutable next state so `Previous Step` / Undo works identically in both modes.
  - Automatic detection of Race Conditions (Lost Update / concurrent CS), Deadlock (all incomplete threads blocked), and Starvation warnings must live in the pure engine, never in React components.

---

# 4. Recommended Project Structure

Use the following structure as the architectural target.

Adapt it to the existing repository when necessary.

Do not reorganize an existing working project simply to match this structure.

```text
os-lab/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.tsx
│   │   ├── routes.tsx
│   │   └── providers/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── features/
│   │   ├── scheduling/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── stores/
│   │   ├── memory/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── stores/
│   │   ├── deadlock/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   └── stores/
│   │   └── synchronization/
│   │       ├── components/
│   │       ├── pages/
│   │       └── stores/
│   │
│   ├── core/
│   │   ├── scheduling/
│   │   ├── memory/
│   │   │   ├── pageReplacement/
│   │   │   ├── allocation/
│   │   │   └── types/
│   │   ├── deadlock/
│   │   │   ├── bankers/
│   │   │   ├── rag/
│   │   │   ├── coffman/
│   │   │   └── types/
│   │   ├── synchronization/
│   │   │   ├── engine/
│   │   │   ├── problems/
│   │   │   └── types/
│   │   ├── metrics/
│   │   ├── validation/
│   │   ├── export/
│   │   └── datasets/
│   │
│   ├── data/
│   │   ├── presets/
│   │   └── references/
│   │
│   ├── lib/
│   │   └── utils/
│   │
│   ├── hooks/
│   │
│   ├── styles/
│   │
│   └── main.tsx
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── PRD.md
├── GEMINI.md
├── DESIGN.md
├── TASKS.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

This is a recommended logical organization, not permission to restructure existing code unnecessarily.

---

# 5. Coding Standards

## 5.1 TypeScript

- Enable strict mode.
- Avoid `any`.
- Avoid unsafe type assertions.
- Define explicit interfaces and types for domain models.
- Prefer discriminated unions for event and state types.
- Keep shared types in dedicated modules.
- Avoid duplicating type definitions.

## 5.2 React

- Use functional components.
- Keep components focused on a single responsibility.
- Separate business logic from presentation.
- Extract reusable behavior into hooks.
- Avoid unnecessarily large components.
- Avoid excessive prop drilling.
- Use memoization only when it provides measurable value.

## 5.3 Pure Functions

Prefer pure functions for:

- Scheduling algorithms.
- Metrics calculations.
- Input validation.
- Dataset generation.
- Simulation transformations.

A function should produce the same output for identical inputs and configuration.

Do not mutate shared input datasets.

## 5.4 Comments

Comments should explain:

- Non-obvious algorithmic decisions.
- Complex scheduling behavior.
- Important edge cases.
- Technical constraints.

Avoid comments that simply repeat the code.

Document mathematical formulas where appropriate.

---

# 6. Naming Conventions

Use consistent naming throughout the project.

| Element | Convention | Example |
|---|---|---|
| React Components | PascalCase | GanttChart.tsx |
| Hooks | camelCase with use | useSimulation.ts |
| Functions | camelCase | calculateWaitingTime |
| Variables | camelCase | remainingTime |
| Types | PascalCase | ProcessInput |
| Interfaces | PascalCase | SimulationResult |
| Constants | UPPER_SNAKE_CASE | DEFAULT_QUANTUM |
| Stores | camelCase | simulationStore |
| Test Files | *.test.ts / *.test.tsx | fcfs.test.ts |

Use descriptive names.

Avoid abbreviations unless they are standard Operating Systems terminology.

Standard abbreviations such as PID, AT, BT, CT, TAT, WT, and RT are acceptable.

---

# 7. Component Guidelines

## 7.1 Component Responsibility

Components must focus on presentation and user interaction.

Examples:

- ProcessTable: Display and edit processes.
- AlgorithmSelector: Select scheduling algorithms.
- GanttChart: Display execution segments.
- ReadyQueue: Display queued processes.
- ProcessStateBoard: Display process states.
- SimulationControls: Control simulation playback.
- MetricsPanel: Display calculated metrics.
- ComparisonTable: Display algorithm comparisons.
- EventLog: Display simulation events.

## 7.2 Reusability

- Reuse shared components where appropriate.
- Avoid creating abstractions for components used only once unless they simplify complexity.
- Keep domain-specific components inside their corresponding feature.
- Keep general UI primitives in shared UI directories.

## 7.3 Visualization Rules

- Never calculate scheduling decisions inside visualization components.
- Never modify simulation results to simplify rendering.
- Derive chart dimensions from the available container.
- Keep process colors consistent.
- Clearly distinguish Idle and Context Switch segments.
- Ensure labels remain readable at different viewport sizes.

---

# 8. State Management Rules

Use Zustand for shared application state.

## 8.1 State Responsibilities

Application state may include:

- Current process dataset.
- Selected scheduling algorithm.
- Algorithm configuration.
- Context Switch Overhead configuration.
- Simulation playback state.
- Current simulation position.
- Loaded scenario.
- Comparison configuration.

## 8.2 State Separation

Separate:

**Domain State**

The actual process data and simulation configuration.

**Simulation State**

The current simulation result and navigation position.

**UI State**

Selected tabs, open panels, modal visibility, and similar presentation state.

## 8.3 Important Rules

- Do not store derived metrics when they can be calculated from simulation results.
- Do not duplicate simulation state across multiple stores.
- Do not allow UI components to directly mutate simulation results.
- Keep simulation history deterministic.
- Reset dependent state when the input dataset or algorithm configuration changes.

Avoid introducing Redux or another state management library.

---

# 9. API Guidelines

## 9.1 External APIs

V1 does not require external APIs.

Do not create unnecessary API integrations.

## 9.2 Internal Module Interfaces

Use well-defined TypeScript interfaces between:

- Scheduling algorithms.
- Simulation engine.
- Metrics engine.
- Dataset generator.
- Visualization components.

## 9.3 Simulation Contract

Every algorithm must return a standardized result.

At minimum, the result must provide:

- Process information.
- Execution segments.
- Simulation events.
- Completion information.
- Scheduling configuration.

The contract must support partial simulation states and complete results.

The exact type definitions must be established during implementation before building dependent visualization components.

Do not create separate incompatible result structures for individual algorithms.

---

# 10. Database Rules

There is no database in V1.

- Do not introduce PostgreSQL.
- Do not introduce MongoDB.
- Do not introduce Firebase.
- Do not introduce Supabase.
- Do not introduce ORM libraries.

Datasets and simulation results are handled locally in the browser.

Persistent cloud storage is outside the current scope.

---

# 11. Error Handling

Provide predictable and user-friendly error handling.

## 11.1 Input Errors

Validate:

- Missing PID.
- Duplicate PID.
- Negative Arrival Time.
- Zero or negative Burst Time.
- Invalid Quantum.
- Invalid Context Switch Overhead.
- Empty datasets.

## 11.2 Simulation Errors

- Prevent execution with invalid configuration.
- Handle empty Ready Queue conditions.
- Handle CPU idle periods.
- Prevent infinite simulation loops.
- Detect invalid or inconsistent simulation results.

## 11.3 UI Errors

- Display understandable error messages.
- Avoid exposing raw stack traces to users.
- Provide appropriate loading, empty, and error states.
- Do not silently ignore failed actions.

Development errors should remain visible in the console.

---

# 12. Security Requirements

Although V1 is a client-side application, follow basic security practices.

- Validate all user-provided inputs.
- Avoid unsafe HTML rendering.
- Do not use eval().
- Do not execute user-provided JavaScript.
- Do not expose secrets or API keys.
- Avoid unnecessary browser storage.
- Use safe file export mechanisms.
- Do not trust imported or generated dataset structures without validation.

No authentication or authorization system is required.

---

# 13. Testing Requirements

Testing is mandatory.

The scheduling engine is the highest-priority testing target.

## 13.1 Unit Tests

Every scheduling algorithm must have independent tests.

Test:

- Normal execution.
- Multiple simultaneous arrivals.
- Different Arrival Times.
- CPU Idle periods.
- Equal Burst Times.
- Preemption.
- Process completion.
- Edge cases involving scheduling boundaries.

Metrics must also have independent unit tests.

## 13.2 Integration Tests

Test:

- Algorithm output to Gantt Chart.
- Algorithm output to Metrics Engine.
- Simulation state to Ready Queue.
- Simulation events to Event Log.
- Previous Step and Next Step synchronization.
- Comparison results across all five algorithms.

## 13.3 Component Tests

Use React Testing Library for:

- Process form validation.
- Process editing.
- Algorithm selection.
- Simulation controls.
- Dataset loading.
- Export interactions.

## 13.4 End-to-End Tests

Use Playwright for critical user journeys across all V1 and V2 modules:

1. V1 CPU Scheduling journeys (create dataset, run FCFS, step SRTF, compare, load preset, random generate, export).
2. Memory Management journeys (run Page Replacement & verify Belady's Anomaly, run Contiguous Allocation with Coalescing & Compaction, compare algorithms, export).
3. Deadlock journeys (run Banker's Safety & Resource Request, build/detect deadlock and safe multi-instance cycle in RAG, toggle Coffman Prevention conditions).
4. Process Synchronization journeys (reproduce Lost Update without Mutex and prevent with Mutex, step Producer-Consumer, Readers-Writers, and Dining Philosophers in both Auto and Manual Thread Interleaving modes).
5. Unified navigation journeys (Dashboard launch cards, unified Scenarios & Reference filtering across all 4 modules).

## 13.5 Test Quality Rules

- Do not test only implementation details.
- Prefer behavior-based assertions.
- Use deterministic datasets.
- Do not rely on random datasets for core algorithm correctness tests.
- Test all known edge cases.
- Never disable a failing test merely to make the build pass.

---

# 14. Dependency Management

- Use only dependencies required by the approved architecture.
- Prefer native browser functionality when sufficient.
- Avoid introducing multiple libraries for the same purpose.
- Do not install packages without understanding their purpose.
- Do not replace approved technologies without approval.
- Keep dependencies reasonably up to date.
- Review package compatibility before installation.
- Avoid unnecessary UI libraries.
- Do not introduce a second charting library when Recharts and custom SVG already cover the requirements.

Before adding a new dependency, explain:

1. What problem it solves.
2. Why existing dependencies are insufficient.
3. Its impact on bundle size and maintenance.
4. Whether a native implementation is practical.

Wait for approval when the dependency materially changes the architecture or adds significant maintenance overhead.

---

# 15. Git Guidelines

Use Git throughout development.

## 15.1 Commit Practices

Use clear and descriptive commit messages.

Suggested format:

- feat: add FCFS scheduling algorithm
- feat: implement Gantt Chart
- fix: correct SRTF preemption logic
- test: add HRRN edge case tests
- refactor: separate metrics calculations
- docs: update simulation architecture

## 15.2 Branching

Use feature branches for independent development tasks when appropriate.

Avoid large commits containing unrelated changes.

## 15.3 Safety

- Never overwrite user changes without approval.
- Never delete existing files without justification.
- Never force-push.
- Never reset or rewrite Git history without explicit approval.
- Inspect Git status before modifying or replacing existing work.

---

# 16. UI/UX Development Rules

- Follow DESIGN.md as the primary source of truth for this project's visual identity and design system.
- Use the UI/UX Pro Max skill to improve design quality, UX decisions, layout patterns, and component choices.
- Project-specific design decisions in DESIGN.md take priority over generic skill recommendations.
- Do not blindly apply skill-generated design suggestions if they conflict with the approved design system.
- Maintain visual consistency across all pages.
- Do not introduce unnecessary UI libraries or dependencies.

Additional requirements:

- The interface language must be English.
- Maintain a professional and minimal visual direction.
- Prioritize information hierarchy and readability.
- Avoid generic AI-generated dashboard styling.
- Do not use decorative elements that interfere with understanding simulation data.
- Use consistent spacing, typography, colors, and component behavior.
- Follow accessibility requirements.
- Ensure the interface works on desktop and mobile.

Do not invent visual design tokens when DESIGN.md already defines them.

---

# 17. Performance Guidelines

- Keep scheduling algorithms efficient.
- Avoid unnecessary React re-renders.
- Avoid recalculating complete simulation results on every visual state update.
- Separate simulation computation from animation.
- Use memoization where appropriate.
- Keep chart rendering efficient.
- Avoid unnecessary dependencies.
- Do not optimize prematurely without evidence.

---

# 18. Agent Behavior and Restrictions

## 18.1 Mandatory Execution Rule

Before starting any coding task:

1. Read PRD.md, GEMINI.md, DESIGN.md, and TASKS.md.
2. Inspect the existing project structure and relevant code.
3. Work on ONE task ID at a time.
4. Respect task dependencies.
5. Implement and test the task.
6. Verify its acceptance criteria.
7. Update TASKS.md by checking off the completed task.
8. Summarize changes and remaining issues.. After completing and verifying a task, check off its `[ ]` box in `TASKS.md` before moving on.

This rule is mandatory.

## 18.2 Inspect Before Modifying

Before modifying any existing file:

- Read its current contents.
- Understand its purpose.
- Inspect relevant imports and dependencies.
- Check how it interacts with other modules.
- Identify existing conventions.

Do not assume the project is empty.

Do not overwrite existing working implementations without understanding them.

## 18.3 One Task at a Time

- Implement only one TASKS.md task ID at a time.
- Do not implement future tasks without authorization.
- Respect task dependencies.
- Avoid unrelated refactoring.
- Keep changes focused.

## 18.4 Approval Requirements

Ask for explicit approval before:

- Changing the approved technology stack.
- Introducing a backend.
- Introducing a database.
- Introducing authentication.
- Replacing major architectural decisions.
- Deleting substantial existing code.
- Performing destructive operations.
- Introducing significant new dependencies.
- Expanding the MVP scope.
- Changing documented scheduling semantics.

Minor implementation details that do not change requirements may be decided independently.

## 18.5 Documentation Consistency

When implementation reveals an ambiguity:

1. Stop the affected implementation.
2. Identify the unresolved requirement.
3. Explain the technical implications.
4. Ask for a decision.
5. Update the relevant documentation after approval.

Never silently redefine product behavior.

## 18.6 No Scope Expansion

Do not independently introduce:

- AI features.
- Authentication.
- Cloud storage or backend services.
- Unapproved Operating Systems modules beyond the four approved modules (CPU Scheduling, Memory Management, Deadlock, Process Synchronization) — e.g., Disk Scheduling, File Systems, or TLB Bit-Level Paging.
- Unapproved visualization features or unapproved product functionality.

Implement only approved requirements.

## 18.7 No Fake Implementations

- Do not use placeholder data for completed functionality.
- Do not hardcode simulation outputs.
- Do not create fake metrics.
- Do not simulate interactivity without implementing actual behavior.
- Do not mark incomplete features as complete.
- Do not skip tests to save time.

## 18.8 Final Reporting

After completing a task, report:

- Task ID.
- What was implemented.
- Files created or modified.
- Tests executed.
- Test results.
- Acceptance criteria status.
- Remaining issues.
- Any newly discovered decisions.

Be concise and factual.

---

# 19. Final Engineering Priorities

When making implementation decisions, follow this priority order:

1. Algorithmic correctness.
2. Deterministic simulation behavior.
3. Consistent domain architecture.
4. Educational clarity.
5. UI/UX quality.
6. Performance.
7. Maintainability.
8. Extensibility.

A visually impressive application with incorrect scheduling behavior is not an acceptable result.

The simulation engine must be reliable before the product is considered complete.

---

# 20. Definition of Done

A task is complete only when:

- Its implementation matches PRD.md.
- Its implementation follows GEMINI.md.
- Its UI follows DESIGN.md when applicable.
- Its acceptance criteria are satisfied.
- Required tests pass.
- No unrelated functionality has been modified.
- TASKS.md reflects its completed status.
- Any remaining limitations are documented.

The agent must never mark a task complete merely because its code has been written.