# OS Lab — Development Roadmap

**Version:** 1.0  
**Status:** MVP Complete  
**All Tasks:** 33 / 33 Completed (100%)

---

# 1. Development Strategy

Development must follow an incremental implementation strategy.

The project should be developed in independently testable tasks.

The simulation engine must be implemented and validated before building complex visualizations.

The recommended implementation order:

1. Project foundation.
2. Domain models and validation.
3. Scheduling algorithms.
4. Simulation engine.
5. Metrics engine.
6. Dataset management.
7. Visualization.
8. Interactive simulation.
9. Algorithm comparison.
10. Learning scenarios and references.
11. Export.
12. Final quality assurance.

## Task Execution Rules

- Execute one task ID at a time.
- Respect dependencies.
- Inspect existing code before modifying it.
- Implement and test each task independently.
- Update this file after completing each task.
- Do not mark tasks complete without verifying acceptance criteria.

---

# 2. Phase 0 — Project Foundation

## T-01: Inspect Repository and Establish Project Baseline

**Related PRD:** General MVP requirements

**Dependencies:** None

**Description:**

Inspect the existing repository and understand its current structure.

Determine whether the project already contains a React/Vite setup.

Identify existing dependencies, configuration, and conventions.

Do not overwrite existing work.

**Expected Outcome:**

A documented understanding of the existing project and an agreed implementation baseline.

**Acceptance Criteria:**

- [x] Existing project structure has been inspected.
- [x] Existing dependencies have been reviewed.
- [x] Existing application entry points are identified.
- [x] Existing tests and scripts are identified.
- [x] Potential conflicts with the approved architecture are documented.
- [x] No existing working implementation has been unnecessarily removed.

**Testing Requirements:**

- Verify the existing application can build or document existing build failures.
- Verify the current test setup, if present.

---

## T-02: Configure Core Development Environment

**Related PRD:** NFR Maintainability, NFR Reliability

**Dependencies:** T-01

**Description:**

Establish the approved development environment.

Configure:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Vitest.
- React Testing Library.
- Playwright.

Configure strict TypeScript settings.

Install only required dependencies.

**Expected Outcome:**

A working development and testing environment.

**Acceptance Criteria:**

- [x] Application starts successfully.
- [x] Production build succeeds.
- [x] TypeScript strict checking works.
- [x] Vitest executes successfully.
- [x] React Testing Library is configured.
- [x] Playwright is configured.
- [x] No unnecessary dependencies are introduced.

**Testing Requirements:**

- Run production build.
- Run TypeScript checking.
- Run an initial test.

---

## T-03: Establish Application Structure and Routing

**Related PRD:** MVP Platform Requirements

**Dependencies:** T-02

**Description:**

Establish the modular application structure and basic navigation.

Create the main application shell and route structure.

Initial routes:

- Dashboard.
- CPU Scheduling Lab.
- Algorithm Comparison.
- Learning Scenarios.
- Algorithm Reference.

**Expected Outcome:**

A navigable application shell with empty but correctly structured pages.

**Acceptance Criteria:**

- [x] Application shell exists.
- [x] Navigation works.
- [x] All required routes resolve.
- [x] Page components are separated.
- [x] No backend dependency is introduced.
- [x] Existing architecture conventions are respected.

**Testing Requirements:**

- Test route rendering.
- Test navigation between pages.
- Verify production build.

---

# 3. Phase 1 — Domain Foundation

## T-04: Define Core Domain Types

**Related PRD:** FR-01, FR-04, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11

**Dependencies:** T-02

**Description:**

Define standardized TypeScript types for:

- Process.
- Process Input.
- Scheduling Algorithm.
- Scheduling Configuration.
- Execution Segment.
- Simulation Event.
- Process State.
- Simulation State.
- Simulation Result.
- Performance Metrics.

Define the shared contracts before implementing dependent algorithms.

**Expected Outcome:**

A consistent domain model used throughout the application.

**Acceptance Criteria:**

- [x] Process input and process state are clearly distinguished.
- [x] Execution segments have standardized fields.
- [x] Events have typed event categories.
- [x] Algorithm configurations are typed.
- [x] Simulation results have a consistent structure.
- [x] Types do not depend on React.
- [x] No unnecessary duplicated type definitions exist.

**Testing Requirements:**

- TypeScript compilation.
- Type-level checks where practical.

---

## T-05: Implement Process Validation

**Related PRD:** FR-01, FR-02

**Dependencies:** T-04

**Description:**

Implement pure validation functions for process datasets.

Validate:

- PID uniqueness.
- Arrival Time.
- Burst Time.
- Empty datasets.
- Numerical input constraints.

**Expected Outcome:**

A reusable validation module.

**Acceptance Criteria:**

- [x] Negative Arrival Time is rejected.
- [x] Zero Burst Time is rejected.
- [x] Negative Burst Time is rejected.
- [x] Duplicate PIDs are rejected.
- [x] Valid datasets are accepted.
- [x] Validation errors are descriptive.
- [x] Validation does not mutate input data.

**Testing Requirements:**

- Unit tests for every validation rule.
- Tests for valid and invalid datasets.
- Tests for edge cases.

---

# 4. Phase 2 — Scheduling Algorithms

## T-06: Implement FCFS

**Related PRD:** FR-04

**Dependencies:** T-04, T-05

**Description:**

Implement First Come First Served scheduling.

Support:

- Different Arrival Times.
- Simultaneous arrivals.
- CPU Idle periods.
- Process completion.
- Deterministic execution ordering.

**Expected Outcome:**

A pure and independently testable FCFS implementation.

**Acceptance Criteria:**

- [x] Processes execute in arrival order.
- [x] Running processes are never preempted.
- [x] Idle periods are handled.
- [x] Every process executes for its full Burst Time.
- [x] Execution segments are chronologically valid.
- [x] Output follows the shared result contract.

**Testing Requirements:**

- Standard FCFS examples.
- Simultaneous arrivals.
- Different Arrival Times.
- Idle CPU.
- Equal Arrival Times.
- Completion-time validation.

---

## T-07: Implement SPN

**Related PRD:** FR-04

**Dependencies:** T-04, T-05

**Description:**

Implement non-preemptive Shortest Process Next.

At every scheduling decision, select the available process with the shortest original Burst Time.

**Expected Outcome:**

A deterministic SPN implementation.

**Acceptance Criteria:**

- [x] Only arrived processes are considered.
- [x] Shortest available Burst Time is selected.
- [x] Running processes are never preempted.
- [x] Equal Burst Time handling follows the approved tie-breaking policy.
- [x] Idle periods are handled.
- [x] Output follows the shared result contract.

**Testing Requirements:**

- Standard SPN example.
- Different Arrival Times.
- Equal Burst Times.
- Idle CPU.
- Non-preemptive behavior.

---

## T-08: Implement HRRN

**Related PRD:** FR-04

**Dependencies:** T-04, T-05

**Description:**

Implement Highest Response Ratio Next.

At every scheduling decision, calculate:

Response Ratio = (Waiting Time + Burst Time) / Burst Time

Select the process with the highest ratio.

**Expected Outcome:**

A correct non-preemptive HRRN implementation.

**Acceptance Criteria:**

- [x] Response Ratio is calculated correctly.
- [x] Only arrived processes are considered.
- [x] Waiting Time is calculated at the scheduling decision.
- [x] Highest Response Ratio is selected.
- [x] Equal ratios follow the approved tie-breaking policy.
- [x] Running processes are never preempted.

**Testing Requirements:**

- Standard HRRN examples.
- Different Arrival Times.
- Equal Response Ratios.
- Numerical precision cases.
- Idle CPU.

---

## T-09: Implement SRTF

**Related PRD:** FR-04

**Dependencies:** T-04, T-05

**Description:**

Implement Shortest Remaining Time First.

The algorithm must select the ready process with the smallest remaining Burst Time.

Support preemption when a newly arrived process has a smaller remaining execution time.

**Expected Outcome:**

A correct preemptive SRTF implementation.

**Acceptance Criteria:**

- [x] Remaining Burst Time is tracked correctly.
- [x] New arrivals can trigger preemption.
- [x] Running processes continue when no better candidate exists.
- [x] Equal remaining times follow the approved policy.
- [x] Process execution totals equal original Burst Times.
- [x] Multiple execution segments are supported.

**Testing Requirements:**

- Standard SRTF examples.
- Preemption cases.
- Equal remaining times.
- Simultaneous arrivals.
- Multiple preemptions.
- Idle CPU.

---

## T-10: Implement Round Robin

**Related PRD:** FR-04

**Dependencies:** T-04, T-05

**Description:**

Implement Round Robin scheduling.

Support configurable Time Quantum.

Use FIFO Ready Queue semantics.

**Expected Outcome:**

A correct Round Robin implementation.

**Acceptance Criteria:**

- [x] Quantum is configurable.
- [x] Invalid Quantum is rejected.
- [x] Processes execute for at most one Quantum per turn.
- [x] Incomplete processes return to the Ready Queue.
- [x] Completed processes leave the queue.
- [x] New arrivals are handled according to the approved boundary policy.
- [x] Idle periods are handled.
- [x] Output follows the shared result contract.

**Testing Requirements:**

- Standard RR examples.
- Quantum larger than Burst Time.
- Quantum smaller than Burst Time.
- Multiple queue rotations.
- Simultaneous arrivals.
- Quantum boundary cases.
- Invalid Quantum.

---

# 5. Phase 3 — Simulation Engine

## T-11: Implement Shared Simulation Engine

**Related PRD:** FR-06, FR-07, FR-08, FR-09, FR-10

**Dependencies:** T-06, T-07, T-08, T-09, T-10

**Description:**

Implement the common simulation execution infrastructure.

The engine must standardize:

- Simulation initialization.
- Time progression.
- Execution segments.
- Process state transitions.
- Scheduling events.
- Simulation completion.

Scheduling behavior must remain inside the algorithm implementations.

The engine must not introduce a second, inconsistent scheduling implementation.

**Expected Outcome:**

A reusable simulation engine that supports all five algorithms.

**Acceptance Criteria:**

- [x] All five algorithms use the same result contract.
- [x] Simulation time progresses correctly.
- [x] Process states remain valid.
- [x] Execution segments are chronological.
- [x] Idle periods are represented.
- [x] Events are recorded.
- [x] Simulation is deterministic.
- [x] Input datasets are not mutated.
- [x] Infinite execution loops are prevented.

**Testing Requirements:**

- Integration tests for all five algorithms.
- Process state consistency tests.
- Timeline consistency tests.
- Deterministic output tests.

---

## T-12: Implement Event History and Simulation Navigation

**Related PRD:** FR-07, FR-10

**Dependencies:** T-11

**Description:**

Implement deterministic simulation history.

Support:

- Initial state.
- Next Step.
- Previous Step.
- Reset.
- Current simulation position.

The engine must preserve enough information to restore previous states accurately.

**Expected Outcome:**

A reversible step-by-step simulation model.

**Acceptance Criteria:**

- [x] Simulation can advance one state at a time.
- [x] Previous Step restores the exact previous state.
- [x] Reset restores the initial state.
- [x] Event history remains synchronized.
- [x] Ready Queue remains synchronized.
- [x] Replaying produces identical results.
- [x] Navigation does not mutate original datasets.

**Testing Requirements:**

- Forward navigation tests.
- Backward navigation tests.
- Reset tests.
- State restoration tests.
- Reproducibility tests.

---

## T-13: Implement Context Switch Overhead

**Related PRD:** FR-05

**Dependencies:** T-11

**Description:**

Implement optional Context Switch Overhead.

The implementation must support configurable switching duration.

Represent switching periods in the simulation timeline.

Do not count switching time as process execution.

**Expected Outcome:**

A simulation engine that accounts for Context Switch Overhead.

**Acceptance Criteria:**

- [x] Default overhead is zero.
- [x] Nonzero overhead affects simulation timing.
- [x] Context Switch segments are represented.
- [x] Process execution totals remain correct.
- [x] Completion Times account for overhead.
- [x] Context Switch Count is calculated consistently.
- [x] Approved initial dispatch and idle transition policies are followed.

**Testing Requirements:**

- Zero-overhead tests.
- Nonzero-overhead tests.
- Multiple process switching.
- Idle transitions.
- Completion-time validation.
- CPU Utilization validation.

**Dependency Note:**

Implementation must wait until unresolved switching semantics in PRD.md are approved.

---

# 6. Phase 4 — Performance Metrics

## T-14: Implement Process-Level Metrics

**Related PRD:** FR-11

**Dependencies:** T-11

**Description:**

Implement calculations for:

- Completion Time.
- Turnaround Time.
- Waiting Time.
- Response Time.

Waiting Time should account for actual Ready Queue waiting periods.

**Expected Outcome:**

A reusable metrics calculation module.

**Acceptance Criteria:**

- [x] Completion Time is correct.
- [x] Turnaround Time is correct.
- [x] Waiting Time is correct.
- [x] Response Time is correct.
- [x] Metrics are calculated for every completed process.
- [x] Metrics remain consistent with execution history.

**Testing Requirements:**

- Independent unit tests.
- Standard scheduling examples.
- Preemptive cases.
- Context Switch cases.
- Edge cases.

---

## T-15: Implement System-Level Metrics

**Related PRD:** FR-11

**Dependencies:** T-13, T-14

**Description:**

Implement:

- Average Waiting Time.
- Average Turnaround Time.
- Average Response Time.
- CPU Utilization.
- Throughput.
- Context Switch Count.

**Expected Outcome:**

A complete system-level metrics engine.

**Acceptance Criteria:**

- [x] Average metrics are correct.
- [x] CPU Utilization uses actual process execution time.
- [x] Context Switch time is excluded from process execution.
- [x] Throughput is calculated using the approved measurement interval.
- [x] Context Switch Count follows the approved switching policy.
- [x] Empty or invalid result sets are handled safely.

**Testing Requirements:**

- Independent formula tests.
- Idle CPU tests.
- Context Switch tests.
- Multiple process tests.
- Zero-duration interval handling.

---

# 7. Phase 5 — Dataset Management

## T-16: Implement Process Dataset Management

**Related PRD:** FR-01

**Dependencies:** T-04, T-05

**Description:**

Implement application functionality for managing process datasets.

Support:

- Adding processes.
- Editing processes.
- Deleting processes.
- Maintaining unique PIDs.
- Assigning stable process colors.

**Expected Outcome:**

A working process management module.

**Acceptance Criteria:**

- [x] Processes can be added.
- [x] Processes can be edited.
- [x] Processes can be deleted.
- [x] PID uniqueness is maintained.
- [x] Inputs are validated.
- [x] Process colors remain stable.
- [x] Dataset changes are reflected immediately.

**Testing Requirements:**

- Component tests.
- Input validation tests.
- Dataset mutation tests.
- Color consistency tests.

---

## T-17: Implement Random Dataset Generator

**Related PRD:** FR-02

**Dependencies:** T-04, T-05

**Description:**

Implement configurable random process generation.

Configuration:

- Number of processes.
- Arrival Time range.
- Burst Time range.

Use a deterministic random seed internally when needed for reproducible testing.

**Expected Outcome:**

A valid random dataset generation module.

**Acceptance Criteria:**

- [x] Process count is configurable.
- [x] Arrival Time range is configurable.
- [x] Burst Time range is configurable.
- [x] Generated datasets contain unique PIDs.
- [x] Generated values satisfy validation rules.
- [x] Generated datasets can be edited.
- [x] Generation does not alter an existing simulation result unexpectedly.

**Testing Requirements:**

- Generator unit tests.
- Range validation tests.
- Uniqueness tests.
- Deterministic seeded tests.

---

## T-18: Implement Preset Scenarios

**Related PRD:** FR-03

**Dependencies:** T-04, T-05

**Description:**

Create the predefined educational scenarios.

Required scenarios:

1. Basic Scheduling.
2. Convoy Effect.
3. Short vs Long Jobs.
4. Different Arrival Times.
5. Preemption.
6. Time Quantum Impact.
7. Context Switch Overhead.

Each scenario must include:

- Name.
- Description.
- Learning objective.
- Process dataset.

**Expected Outcome:**

A reusable scenario library.

**Acceptance Criteria:**

- [x] All seven scenarios exist.
- [x] Each scenario has valid data.
- [x] Each scenario has an educational objective.
- [x] Scenarios can be loaded.
- [x] Loaded datasets can be edited.
- [x] Original preset data is not mutated.

**Testing Requirements:**

- Preset validation tests.
- Scenario loading tests.
- Data immutability tests.

---

# 8. Phase 6 — Core Visualizations

## T-19: Implement Gantt Chart

**Related PRD:** FR-08

**Dependencies:** T-11

**Description:**

Build the custom SVG-based Gantt Chart.

Support:

- Process execution segments.
- Idle periods.
- Context Switch periods.
- Timeline labels.
- Segment inspection.
- Partial simulation visualization.

**Expected Outcome:**

A reusable and accurate Gantt Chart component.

**Acceptance Criteria:**

- [x] Segment widths represent actual durations.
- [x] Timeline ordering is correct.
- [x] Process colors remain consistent.
- [x] Idle periods are distinguishable.
- [x] Context Switch periods are distinguishable.
- [x] Labels remain readable.
- [x] Segment details are inspectable.
- [x] Partial simulations are supported.
- [x] Large timelines remain usable through scrolling or scaling.

**Testing Requirements:**

- Rendering tests.
- Segment duration tests.
- Timeline ordering tests.
- Interaction tests.
- Responsive behavior tests.

---

## T-20: Implement Ready Queue and Process State Board

**Related PRD:** FR-09

**Dependencies:** T-12

**Description:**

Create visual components for:

- Ready Queue.
- Running Process.
- New Processes.
- Completed Processes.

Display remaining Burst Time where relevant.

**Expected Outcome:**

A synchronized process-state visualization.

**Acceptance Criteria:**

- [x] Every process has one valid state.
- [x] Ready Queue ordering is correct.
- [x] Running process is correctly displayed.
- [x] New processes are distinguishable.
- [x] Completed processes are distinguishable.
- [x] UI updates after simulation navigation.
- [x] Visual states match engine state.

**Testing Requirements:**

- Component tests.
- State synchronization tests.
- Forward/backward navigation tests.

---

## T-21: Implement Event Log

**Related PRD:** FR-10

**Dependencies:** T-11

**Description:**

Create a chronological Event Log.

Display:

- Event time.
- Event type.
- Process identifier where relevant.
- Short event explanation.

**Expected Outcome:**

A readable and synchronized simulation event history.

**Acceptance Criteria:**

- [x] Events appear in chronological order.
- [x] Timestamps are correct.
- [x] Event descriptions are accurate.
- [x] Process identifiers are correct.
- [x] Event history updates with simulation navigation.

**Testing Requirements:**

- Event rendering tests.
- Event ordering tests.
- Simulation synchronization tests.

---

# 9. Phase 7 — Simulation Experience

## T-22: Implement Algorithm Selection and Configuration UI

**Related PRD:** FR-04, FR-05, FR-06

**Dependencies:** T-16

**Description:**

Build the algorithm selection interface.

Display all five supported algorithms.

Allow configuration of:

- RR Quantum.
- Context Switch Overhead.

Display scheduling classification.

**Expected Outcome:**

A functional algorithm configuration interface.

**Acceptance Criteria:**

- [x] All five algorithms are selectable.
- [x] Algorithm classifications are visible.
- [x] RR Quantum is configurable.
- [x] Invalid Quantum is rejected.
- [x] Context Switch Overhead is configurable.
- [x] Default configurations are valid.
- [x] Configuration changes invalidate stale results appropriately.

**Testing Requirements:**

- Component tests.
- Configuration validation tests.
- State update tests.

---

## T-23: Implement Full Simulation Experience

**Related PRD:** FR-06, FR-08, FR-11

**Dependencies:** T-11, T-14, T-15, T-19, T-22

**Description:**

Connect the simulation engine to the UI.

Allow users to execute a complete simulation and inspect the resulting timeline and metrics.

**Expected Outcome:**

A working full simulation workflow.

**Acceptance Criteria:**

- [x] User can select a dataset.
- [x] User can select an algorithm.
- [x] User can configure parameters.
- [x] User can execute simulation.
- [x] Gantt Chart displays the complete result.
- [x] Process metrics are displayed.
- [x] System metrics are displayed.
- [x] Invalid configurations prevent execution.

**Testing Requirements:**

- Integration tests.
- Full simulation workflow tests.
- Metrics synchronization tests.

---

## T-24: Implement Step-by-Step Simulation Experience

**Related PRD:** FR-07, FR-09, FR-10

**Dependencies:** T-12, T-19, T-20, T-21, T-22

**Description:**

Connect deterministic simulation history to interactive UI controls.

Implement:

- Play.
- Pause.
- Next Step.
- Previous Step.
- Reset.
- Speed Selector.

Display detailed scheduling explanations.

**Expected Outcome:**

A complete interactive learning experience.

**Acceptance Criteria:**

- [x] Play advances simulation automatically.
- [x] Pause stops playback.
- [x] Next Step advances correctly.
- [x] Previous Step restores the exact previous state.
- [x] Reset restores initial state.
- [x] Speed changes playback timing only.
- [x] Gantt Chart updates correctly.
- [x] Ready Queue updates correctly.
- [x] Process states update correctly.
- [x] Event Log updates correctly.
- [x] Scheduling explanations reflect actual decisions.

**Testing Requirements:**

- Playback tests.
- Navigation tests.
- Reset tests.
- Speed tests.
- State synchronization tests.
- Explanation accuracy tests.

---

# 10. Phase 8 — Algorithm Comparison

## T-25: Implement Comparison Engine Integration

**Related PRD:** FR-12

**Dependencies:** T-11, T-13, T-14, T-15

**Description:**

Implement the application-level comparison functionality.

Run all five algorithms against the same process dataset.

Apply shared Context Switch configuration and the configured RR Quantum.

**Expected Outcome:**

A standardized comparison result containing all five algorithm outputs.

**Acceptance Criteria:**

- [x] All five algorithms execute.
- [x] Input datasets remain identical.
- [x] Configuration is applied consistently.
- [x] Each result contains complete metrics.
- [x] Each result contains its execution timeline.
- [x] Comparison does not mutate source data.

**Testing Requirements:**

- Comparison integration tests.
- Input immutability tests.
- Metrics consistency tests.
- Algorithm coverage tests.

---

## T-26: Implement Comparison Workspace UI

**Related PRD:** FR-12

**Dependencies:** T-19, T-25

**Description:**

Build the comparison workspace.

Display:

- Comparison table.
- Average metric charts.
- Individual algorithm results.
- Individual Gantt Charts.

Use Recharts for standard metric visualizations.

**Expected Outcome:**

A complete algorithm comparison interface.

**Acceptance Criteria:**

- [x] All five algorithms appear in comparison.
- [x] Average metrics are displayed.
- [x] Process-level results are inspectable.
- [x] Gantt Charts can be inspected individually.
- [x] Metric charts use correct values.
- [x] The interface identifies best metric values without declaring a universal algorithm winner.
- [x] Comparison remains readable across supported screen sizes.

**Testing Requirements:**

- Component tests.
- Comparison data rendering tests.
- Chart data validation tests.
- Responsive tests.

---

# 11. Phase 9 — Educational Content

## T-27: Implement Learning Scenarios Interface

**Related PRD:** FR-03

**Dependencies:** T-18, T-03

**Description:**

Build the Learning Scenarios page.

Display available scenarios with:

- Title.
- Description.
- Learning objective.
- Load action.

**Expected Outcome:**

A functional educational scenario browser.

**Acceptance Criteria:**

- [x] All seven scenarios are displayed.
- [x] Scenario descriptions are readable.
- [x] Learning objectives are visible.
- [x] Users can load a scenario.
- [x] Loaded scenarios open in the Scheduling Lab.
- [x] Existing preset data remains unchanged.

**Testing Requirements:**

- Component tests.
- Scenario loading tests.
- Navigation tests.

---

## T-28: Implement Algorithm Reference

**Related PRD:** FR-14

**Dependencies:** T-03

**Description:**

Build educational reference content for all five scheduling algorithms.

Include:

- Algorithm name.
- Scheduling classification.
- Core selection principle.
- Explanation.
- Advantages.
- Limitations.
- Relevant formulas.

**Expected Outcome:**

A structured algorithm reference section.

**Acceptance Criteria:**

- [x] FCFS reference exists.
- [x] SPN reference exists.
- [x] HRRN reference exists.
- [x] RR reference exists.
- [x] SRTF reference exists.
- [x] HRRN formula is correct.
- [x] RR Quantum is explained.
- [x] SRTF preemption is explained.
- [x] Explanations match implemented behavior.

**Testing Requirements:**

- Content completeness checks.
- Navigation tests.
- Formula verification.

---

# 12. Phase 10 — Export

## T-29: Implement CSV Export

**Related PRD:** FR-13

**Dependencies:** T-14, T-15

**Description:**

Implement CSV export for approved structured simulation data.

Potential contents:

- Process inputs.
- Process metrics.
- System metrics.
- Execution segments.

The final export schema must be confirmed before implementation.

**Expected Outcome:**

Downloadable CSV simulation data.

**Acceptance Criteria:**

- [x] CSV generation works.
- [x] Exported values match simulation results.
- [x] Column names are understandable.
- [x] Filenames are meaningful.
- [x] Special characters are handled correctly.
- [x] Export does not mutate simulation state.

**Testing Requirements:**

- CSV content tests.
- Formatting tests.
- Download workflow tests.

---

## T-30: Implement Gantt Chart Image Export

**Related PRD:** FR-13

**Dependencies:** T-19

**Description:**

Implement image export for Gantt Chart visualization.

PNG is the recommended format.

**Expected Outcome:**

Downloadable Gantt Chart image.

**Acceptance Criteria:**

- [x] Chart export works.
- [x] Exported image preserves process colors.
- [x] Timeline labels remain readable.
- [x] Image contains the complete chart.
- [x] Export works for partial and completed simulations where applicable.
- [x] Export does not modify simulation state.

**Testing Requirements:**

- Export generation tests.
- Image dimension tests.
- Download workflow tests.

---

# 13. Phase 11 — Application Integration and Quality Assurance

## T-31: Implement Main Dashboard and Application Navigation

**Related PRD:** MVP Platform Requirements

**Dependencies:** T-03, T-22, T-26, T-27, T-28

**Description:**

Complete the main dashboard and integrate all application sections.

The dashboard should provide navigation to:

- CPU Scheduling Lab.
- Algorithm Comparison.
- Learning Scenarios.
- Algorithm Reference.

Display supported algorithms and a concise product introduction.

Do not invent user statistics or progress metrics.

**Expected Outcome:**

A coherent application entry point.

**Acceptance Criteria:**

- [x] Dashboard is functional.
- [x] All primary sections are accessible.
- [x] Navigation is consistent.
- [x] No fake analytics are displayed.
- [x] Responsive behavior is correct.

**Testing Requirements:**

- Navigation tests.
- Dashboard component tests.
- Responsive layout tests.

---

## T-32: Implement Responsive Layout and Accessibility Improvements

**Related PRD:** NFR Usability, NFR Accessibility, MVP Platform Requirements

**Dependencies:** T-23, T-24, T-26, T-27, T-28

**Description:**

Review all application pages and ensure responsive and accessible behavior.

Focus on:

- Navigation.
- Process tables.
- Gantt Chart.
- Simulation controls.
- Metrics.
- Comparison tables.
- Forms.

**Expected Outcome:**

A usable desktop and mobile experience.

**Acceptance Criteria:**

- [x] Desktop layouts work.
- [x] Tablet layouts work.
- [x] Mobile layouts work.
- [x] Keyboard navigation works.
- [x] Focus indicators are visible.
- [x] Important information does not rely only on color.
- [x] Chart information has accessible text alternatives.
- [x] Reduced motion is respected.
- [x] No essential functionality is inaccessible on mobile.

**Testing Requirements:**

- Responsive browser tests.
- Keyboard navigation tests.
- Accessibility checks.
- Critical component interaction tests.

---

## T-33: End-to-End Testing and Release Validation

**Related PRD:** All MVP Requirements

**Dependencies:** T-23 through T-32

**Description:**

Execute complete end-to-end testing of the application.

Verify the core user journeys.

### Required Journeys

1. Create a dataset manually.
2. Execute FCFS.
3. Execute SPN.
4. Execute HRRN.
5. Execute SRTF step by step.
6. Execute RR with a custom Quantum.
7. Navigate backward and forward.
8. Configure Context Switch Overhead.
9. Compare all five algorithms.
10. Generate a random dataset.
11. Load a preset scenario.
12. Export CSV.
13. Export Gantt Chart image.

**Expected Outcome:**

A validated MVP release candidate.

**Acceptance Criteria:**

- [x] All critical user journeys pass.
- [x] All scheduling algorithms pass regression tests.
- [x] Metrics are correct.
- [x] Comparison is correct.
- [x] Step-by-step behavior is correct.
- [x] Export functionality works.
- [x] Production build succeeds.
- [x] No critical runtime errors remain.
- [x] No unresolved critical bugs remain.

**Testing Requirements:**

- Complete Playwright suite.
- Complete Vitest suite.
- Production build.
- TypeScript checking.
- Manual browser verification.

---

# 14. Task Dependencies

The following dependency groups summarize the recommended development order.

| Group | Tasks |
|---|---|
| Foundation | T-01 → T-02 → T-03 |
| Domain | T-04 → T-05 |
| Algorithms | T-06, T-07, T-08, T-09, T-10 |
| Simulation | T-11 → T-12 |
| Context Switching | T-13 |
| Metrics | T-14 → T-15 |
| Dataset Management | T-16, T-17, T-18 |
| Visualization | T-19, T-20, T-21 |
| Simulation UI | T-22 → T-23, T-24 |
| Comparison | T-25 → T-26 |
| Educational Content | T-27, T-28 |
| Export | T-29, T-30 |
| Final Integration | T-31 → T-32 → T-33 |

## Parallel Development Opportunities

The following tasks can be developed independently after their dependencies are satisfied:

- T-06, T-07, T-08, T-09, T-10: Scheduling algorithms.
- T-16, T-17, T-18: Dataset management.
- T-19, T-20, T-21: Visualization components.
- T-27 and T-28: Educational content.

Parallel implementation is optional.

The agent must still execute and verify one task ID at a time unless explicitly instructed otherwise.

---

# 15. Requirement Traceability Matrix

Every MVP requirement in PRD.md must map to at least one development task.

| PRD Requirement | Related Tasks |
|---|---|
| FR-01 Process Management | T-05, T-16 |
| FR-02 Random Dataset Generation | T-17 |
| FR-03 Preset Scenarios | T-18, T-27 |
| FR-04 Scheduling Algorithms | T-06, T-07, T-08, T-09, T-10, T-22 |
| FR-05 Context Switch Overhead | T-13, T-22 |
| FR-06 Full Simulation | T-11, T-23 |
| FR-07 Step-by-Step Simulation | T-12, T-24 |
| FR-08 Gantt Chart | T-19, T-23 |
| FR-09 Ready Queue and Process States | T-20, T-24 |
| FR-10 Event Log | T-21, T-24 |
| FR-11 Performance Metrics | T-14, T-15, T-23 |
| FR-12 Algorithm Comparison | T-25, T-26 |
| FR-13 Export | T-29, T-30 |
| FR-14 Algorithm Reference | T-28 |

Additional requirements:

| Requirement | Related Tasks |
|---|---|
| Application Structure | T-01, T-02, T-03 |
| Domain Architecture | T-04 |
| Validation | T-05 |
| Responsive Design | T-32 |
| Accessibility | T-32 |
| Dashboard | T-31 |
| Release Quality | T-33 |

---

# 16. Unresolved Decisions and Implementation Dependencies

The following decisions must be resolved before implementing affected tasks.

| Decision | Affected Tasks |
|---|---|
| Tie-breaking policy | T-06 through T-10 |
| RR Quantum boundary behavior | T-10 |
| Context Switch initial dispatch | T-13 |
| Context Switch behavior around Idle | T-13 |
| Scheduling during Context Switch | T-13 |
| CPU Utilization interval | T-15 |
| Throughput interval | T-15 |
| CSV schema | T-29 |
| Image export details | T-30 |
| Dark-only vs Light/Dark | T-32 |
| Display precision and time formatting | T-19, T-23, T-26 |

Do not silently decide these policies during implementation.

If a decision affects a task, request clarification before completing that task.

---

# 17. Definition of Done

A task can be marked complete only when:

1. Its implementation matches the related PRD requirements.
2. Its acceptance criteria are satisfied.
3. Required tests pass.
4. No unrelated functionality has been modified.
5. Existing functionality remains intact.
6. Documentation has been updated if necessary.
7. The task checkbox has been checked.

A task must not be marked complete simply because implementation has started or code has been generated.

---

# 18. Final MVP Completion Checklist

## Foundation
- [x] Project environment configured.
- [x] Application structure established.
- [x] Navigation implemented.

## Scheduling
- [x] FCFS implemented and tested.
- [x] SPN implemented and tested.
- [x] HRRN implemented and tested.
- [x] SRTF implemented and tested.
- [x] Round Robin implemented and tested.

## Simulation
- [x] Shared simulation engine.
- [x] Deterministic simulation history.
- [x] Previous / Next navigation.
- [x] Context Switch Overhead.

## Visualization
- [x] Gantt Chart.
- [x] Ready Queue.
- [x] Process State Board.
- [x] Event Log.

## Analysis
- [x] Process-level metrics.
- [x] System-level metrics.
- [x] Algorithm comparison.

## Dataset Management
- [x] Manual process management.
- [x] Random generation.
- [x] Preset scenarios.

## Educational Content
- [x] Learning Scenarios page.
- [x] Algorithm Reference.

## Export
- [x] CSV export.
- [x] Gantt Chart image export.

## Quality
- [x] Responsive interface.
- [x] Accessibility.
- [x] Unit tests.
- [x] Integration tests.
- [x] End-to-end tests.
- [x] Production build.

---

# 19. Final Development Principle

OS Lab must be developed as a reliable simulation engine with a high-quality educational interface.

Do not build the entire application in one step.

Complete each task independently, verify its behavior, and then move to dependent tasks.

The quality of the scheduling engine, correctness of metrics, and clarity of visualizations are the defining characteristics of this project.