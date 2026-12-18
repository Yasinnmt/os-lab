# OS Lab — Product Requirements Document

**Version:** 1.0  
**Status:** MVP Specification  
**Product Type:** Web Application  
**Primary Language:** English  
**Target Platform:** Desktop and Mobile Web

---

# 1. Project Overview

## 1.1 Product Name

OS Lab

## 1.2 Product Description

OS Lab is an interactive educational web application designed to help computer science students understand Operating Systems concepts through simulation, visualization, and experimentation.

The first release focuses exclusively on CPU Scheduling.

Students can create process datasets, execute different CPU scheduling algorithms, observe their behavior through interactive visualizations, inspect execution decisions step by step, and compare algorithm performance using standardized metrics.

## 1.3 Product Vision

Build an extensible, interactive learning environment where students can understand how operating system algorithms work by experimenting with them rather than only reading theoretical explanations.

The CPU Scheduling module will establish the architectural foundation for future Operating Systems learning modules.

## 1.4 Core Product Principles

1. **Learn by Experimenting:** Students should be able to modify inputs and immediately observe the consequences.
2. **Visual Understanding:** Scheduling behavior must be represented through clear and accurate visualizations.
3. **Algorithmic Accuracy:** Simulation results must be deterministic, mathematically correct, and testable.
4. **Explainable Behavior:** The application should explain why scheduling decisions occur.
5. **Extensibility:** The architecture must support future Operating Systems modules without requiring a complete rewrite.

---

# 2. Problem Statement

Traditional Operating Systems education often relies on static diagrams, textbook examples, and manually calculated scheduling tables.

Students frequently struggle to understand:

- How scheduling algorithms select processes.
- How preemption changes execution order.
- How the Ready Queue evolves over time.
- Why different algorithms produce different performance metrics.
- How Arrival Time, Burst Time, and Time Quantum affect scheduling.
- How Context Switch Overhead affects overall performance.

Existing theoretical explanations do not always provide an interactive environment for experimenting with these concepts.

OS Lab addresses this problem by providing a unified simulation and visualization environment.

---

# 3. Goals and Objectives

## 3.1 Primary Goals

- Provide an accurate implementation of five CPU scheduling algorithms.
- Allow students to create and experiment with custom process datasets.
- Visualize scheduling execution through Gantt Charts.
- Provide detailed step-by-step simulation.
- Display Ready Queue and process states.
- Calculate comprehensive scheduling performance metrics.
- Enable direct comparison of all supported algorithms.
- Provide predefined educational scenarios.

## 3.2 Success Criteria

The MVP is considered successful when:

1. All five algorithms produce mathematically correct scheduling results.
2. Students can execute simulations in both full and step-by-step modes.
3. Every scheduling decision can be inspected and understood.
4. All algorithms can be compared using the same dataset.
5. All performance metrics are calculated consistently.
6. Users can generate, load, and export datasets.
7. The application works reliably on desktop and mobile browsers.

---

# 4. Target Users and Personas

## Primary Audience: Computer Science Students

### Persona 1: Beginner Student

**Background:** Currently studying introductory Operating Systems.

**Needs:**
- Understand basic scheduling algorithms.
- See how processes move through the system.
- Understand Gantt Charts.
- Learn the differences between preemptive and non-preemptive scheduling.

**Expected Experience:**

The student enters a few processes, selects FCFS, executes the simulation, and observes the resulting Gantt Chart.

### Persona 2: Exam Preparation Student

**Background:** Familiar with scheduling algorithms but needs practice solving problems.

**Needs:**
- Experiment with different process configurations.
- Verify manually calculated answers.
- Compare scheduling metrics.
- Understand edge cases.
- Practice with predefined scenarios.

**Expected Experience:**

The student creates a dataset, executes multiple algorithms, and compares Waiting Time, Turnaround Time, and Response Time.

### Persona 3: Advanced Student

**Background:** Understands scheduling concepts and wants deeper technical understanding.

**Needs:**
- Inspect scheduling decisions.
- Understand preemption behavior.
- Experiment with Context Switch Overhead.
- Observe Ready Queue transitions.
- Investigate algorithm performance under different workloads.

**Expected Experience:**

The student executes SRTF or RR step by step, examines scheduling events, and analyzes the impact of different configurations.

---

# 5. User Stories

## Process Management

- As a student, I want to add processes manually so I can create custom scheduling problems.
- As a student, I want to edit and remove processes so I can modify my dataset.
- As a student, I want to generate random datasets so I can practice with different inputs.
- As a student, I want predefined scenarios so I can explore specific scheduling behaviors.

## Simulation

- As a student, I want to select an algorithm so I can observe its behavior.
- As a student, I want to execute a complete simulation so I can see the final scheduling result.
- As a student, I want to execute a simulation step by step so I can understand individual scheduling decisions.
- As a student, I want to move backward and forward through simulation history.
- As a student, I want to see the Ready Queue and process states at every simulation step.

## Visualization

- As a student, I want to see a Gantt Chart so I can understand execution order and timing.
- As a student, I want to distinguish processes visually.
- As a student, I want to inspect individual execution segments.

## Performance Analysis

- As a student, I want to see scheduling metrics so I can evaluate algorithm performance.
- As a student, I want to compare algorithms using identical input datasets.
- As a student, I want visual comparisons so I can identify performance differences.

## Export

- As a student, I want to export simulation results so I can use them in my study notes.

---

# 6. Functional Requirements

## FR-01: Process Management

The application must provide an interface for managing process datasets.

### Process Data Model

Each process must contain:

| Field | Type | Description |
|---|---|---|
| PID | Unique identifier | Process identifier |
| Arrival Time (AT) | Non-negative integer | Time when process enters the system |
| Burst Time (BT) | Positive integer | Total CPU execution time |
| Color | Visual property | Consistent process visualization color |

Priority is not required in V1.

### Required Operations

- Add process.
- Edit process.
- Delete process.
- Display all processes in a table.
- Validate process inputs.
- Prevent duplicate PIDs.
- Maintain a consistent color for each process throughout a simulation.

### Acceptance Criteria

- Users can add, edit, and delete processes.
- Arrival Time cannot be negative.
- Burst Time must be greater than zero.
- PID values must be unique within a dataset.
- Invalid input must produce understandable validation feedback.
- Changes must be reflected in the dataset immediately.

---

## FR-02: Dataset Generation

Users must be able to generate random process datasets.

### Configuration

The generator should allow configuration of:

- Number of processes.
- Arrival Time range.
- Burst Time range.

The generator must produce valid datasets.

### Acceptance Criteria

- Users can generate a random dataset.
- Generated processes satisfy all validation rules.
- Generated datasets can be edited before simulation.
- Random generation must not produce duplicate PIDs.
- Random generation must not modify a currently running simulation.

---

## FR-03: Preset Scenarios

The application must provide predefined datasets designed to demonstrate scheduling concepts.

### Initial Presets

| Scenario | Educational Purpose |
|---|---|
| Basic Scheduling | Understand basic scheduling behavior |
| Convoy Effect | Observe the limitations of FCFS |
| Short vs Long Jobs | Compare FCFS and SPN |
| Different Arrival Times | Understand process arrival behavior |
| Preemption | Understand SRTF |
| Time Quantum Impact | Understand Round Robin |
| Context Switch Overhead | Understand switching costs |

Each preset should include:

- Scenario name.
- Short description.
- Process dataset.
- Intended learning objective.

### Acceptance Criteria

- Users can browse available scenarios.
- Selecting a scenario loads its dataset.
- Loaded datasets can be edited.
- Each scenario produces valid simulation inputs.
- Scenario descriptions explain what students should observe.

---

## FR-04: Scheduling Algorithms

The application must implement exactly five algorithms in V1.

### Non-Preemptive Algorithms

**1. FCFS — First Come First Served**

Processes execute in arrival order.

Once a process receives the CPU, it continues until completion.

**2. SPN — Shortest Process Next**

Selects the available process with the shortest total Burst Time.

Once selected, execution continues until completion.

SPN is equivalent to non-preemptive SJF.

**3. HRRN — Highest Response Ratio Next**

Selects the available process with the highest response ratio.

Response Ratio:

RR = (Waiting Time + Burst Time) / Burst Time

The waiting time is calculated at the scheduling decision point.

### Preemptive Algorithms

**4. Round Robin (RR)**

Processes receive CPU time in a circular queue.

Each process can execute for at most the configured Time Quantum before being moved to the end of the Ready Queue, unless it completes earlier.

The Time Quantum must be configurable by the user.

**5. SRTF — Shortest Remaining Time First**

Selects the ready process with the smallest remaining execution time.

A running process can be preempted when a newly available process has a shorter remaining execution time.

### General Requirements

- Every algorithm must implement a consistent simulation interface.
- All algorithms must use the same process input model.
- All algorithms must produce standardized execution segments and metrics.
- Algorithms must be independently testable.
- Algorithms must handle idle CPU periods.
- Algorithm outputs must be deterministic.

### Acceptance Criteria

- All five algorithms execute successfully.
- Each algorithm follows its specified scheduling policy.
- Preemptive algorithms correctly interrupt running processes.
- Non-preemptive algorithms never interrupt a running process.
- Round Robin respects the configured quantum.
- HRRN calculates response ratios correctly.
- SRTF correctly handles changing remaining execution times.
- All algorithms handle processes with different Arrival Times.

---

## FR-05: Context Switch Overhead

Users must optionally configure Context Switch Overhead.

### Requirements

- Context Switch Overhead is configurable.
- Default overhead is zero.
- A nonzero overhead must affect simulation timing.
- Context Switch events must be represented in the timeline.
- Context Switch time must not be counted as process execution time.

### Acceptance Criteria

- Users can enable or disable overhead by setting its value.
- Zero overhead produces no additional switching time.
- Nonzero overhead affects subsequent scheduling and completion times.
- Process execution totals remain equal to their original Burst Times.
- Context Switch Count and timing are calculated consistently.

**[NEEDS DECISION]**

The precise policy for initial dispatch, switching to Idle, switching between processes, and whether scheduling decisions can change during switching must be finalized before implementation.

---

## FR-06: Full Simulation

Users must be able to execute a complete scheduling simulation.

### Requirements

- Select an algorithm.
- Configure algorithm-specific settings.
- Execute the simulation.
- Display the complete Gantt Chart.
- Display process-level metrics.
- Display system-level metrics.

### Acceptance Criteria

- The simulation completes without requiring manual intervention.
- All execution segments are displayed in chronological order.
- Idle periods are represented.
- Completion Times and other metrics match the simulation output.
- Invalid configurations cannot be executed.

---

## FR-07: Step-by-Step Simulation

The application must support detailed interactive simulation.

This is a core educational feature.

### Simulation Controls

- Play.
- Pause.
- Next Step.
- Previous Step.
- Reset.
- Simulation Speed.

### Information Displayed

At each simulation state:

- Current simulation time.
- Currently running process.
- Ready Queue.
- Process states.
- Remaining Burst Time.
- Scheduling events.
- Scheduling decision explanations.
- Gantt Chart progress.

### Educational Explanations

The application must explain relevant decisions.

Examples:

- FCFS: Why a process was selected based on arrival order.
- SPN: Why the shortest available process was selected.
- HRRN: Response ratios of available processes and the selected process.
- SRTF: Why a running process was preempted.
- RR: Why the current process was interrupted after its quantum expired.

### Simulation History

Previous Step must restore the exact previous state.

The simulation must be deterministic.

### Acceptance Criteria

- Users can advance simulation states.
- Users can move backward.
- Previous Step restores the correct Ready Queue and process states.
- Reset restores the initial state.
- Play advances the simulation automatically.
- Pause stops automatic advancement.
- Speed changes affect playback speed without changing simulation results.
- Decision explanations correspond to actual scheduling decisions.
- Replaying the same simulation produces identical results.

**Important:** Simulation progression must be based on deterministic simulation states, not directly on animation frames or browser rendering time.

---

## FR-08: Gantt Chart Visualization

The application must display scheduling results through an interactive Gantt Chart.

### Requirements

- Display process execution segments.
- Display Idle periods.
- Display Context Switch periods.
- Show segment start and end times.
- Maintain consistent process colors.
- Support multiple execution segments for preempted processes.
- Support inspection of individual segments.
- Support visualization of partially completed simulations.

### Acceptance Criteria

- Gantt Chart accurately represents the simulation timeline.
- Segment durations match the simulation engine output.
- Process labels are correct.
- Idle and Context Switch periods are distinguishable.
- Hovering or selecting a segment displays relevant details.
- The chart updates as step-by-step execution progresses.

---

## FR-09: Ready Queue and Process State Visualization

The application must provide a visual representation of process states.

### Required States

- New: Has not arrived.
- Ready: Waiting for CPU allocation.
- Running: Currently executing.
- Completed: Finished execution.

### Requirements

- Display the Ready Queue.
- Display the Running Process.
- Display processes that have not arrived.
- Display completed processes.
- Update states after each simulation event.

### Acceptance Criteria

- Every process has exactly one valid state at a given simulation point.
- State transitions follow the algorithm's execution.
- Ready Queue order matches the actual scheduling policy.
- The visualization remains synchronized with the simulation engine.

---

## FR-10: Event Log

The application must provide a chronological record of important simulation events.

Examples:

- Process Arrival.
- Process Started.
- Process Preempted.
- Quantum Expired.
- Process Completed.
- Context Switch Started.
- CPU Idle.

### Acceptance Criteria

- Events appear in chronological order.
- Each event contains its simulation time.
- Event descriptions accurately represent the underlying simulation.
- Users can inspect relevant events during step-by-step execution.

---

## FR-11: Performance Metrics

The application must calculate comprehensive scheduling metrics.

### Process-Level Metrics

| Metric | Definition |
|---|---|
| Completion Time (CT) | Time when the process completes |
| Turnaround Time (TAT) | CT - AT |
| Waiting Time (WT) | Total time spent waiting in the Ready Queue |
| Response Time (RT) | First CPU execution start - AT |

### System-Level Metrics

**Average Waiting Time**

Average of all process Waiting Times.

**Average Turnaround Time**

Average of all process Turnaround Times.

**Average Response Time**

Average of all process Response Times.

**CPU Utilization**

Total time spent executing processes divided by total simulation duration, multiplied by 100.

Context Switch Overhead is excluded from process execution time.

**Throughput**

Number of completed processes divided by total simulation duration.

**Context Switch Count**

Number of actual process-to-process context switches under the finalized switching policy.

### Acceptance Criteria

- All process-level metrics are displayed.
- All system-level metrics are displayed.
- Calculations are consistent with execution segments and process states.
- Waiting Time accounts for actual Ready Queue waiting periods.
- Context Switch Overhead is not counted as process execution.
- Metric calculations are independently unit-tested.

**[NEEDS DECISION]**

The exact CPU Utilization and Throughput measurement interval must be finalized, particularly when the simulation contains initial idle time or Context Switch Overhead.

---

## FR-12: Algorithm Comparison

Users must be able to compare all five algorithms using a shared dataset.

### Requirements

- Use the same process dataset for all algorithms.
- Execute FCFS, SPN, HRRN, RR, and SRTF.
- Apply the same Context Switch Overhead configuration.
- Apply the configured RR Quantum.
- Display all system-level metrics.
- Display process-level results.
- Provide visual metric comparisons.
- Allow users to inspect individual algorithm results.

### Visualization

- Comparison table.
- Bar charts for relevant metrics.
- Individual Gantt Charts.
- Algorithm-specific result details.

### Acceptance Criteria

- All five algorithms are executed against identical process inputs.
- Each algorithm uses its correct configuration.
- Metrics are displayed consistently.
- The comparison does not alter the original dataset.
- Users can inspect each algorithm's individual execution timeline.

---

## FR-13: Export

Users must be able to export simulation results.

### Required Export Categories

- Process data.
- Scheduling results.
- Performance metrics.
- Gantt Chart visualization.

**[NEEDS DECISION]**

Recommended formats:

- CSV for structured process and metric data.
- PNG for Gantt Chart images.

The exact export format and contents should be confirmed before implementation.

### Acceptance Criteria

- Users can export completed simulation results.
- Exported values match the displayed simulation results.
- Exported files have meaningful filenames.
- Export operations do not modify simulation state.

---

## FR-14: Algorithm Reference

The application must provide concise educational explanations for the five supported algorithms.

Each reference should include:

- Algorithm name.
- Scheduling type.
- Core selection principle.
- Explanation of how it works.
- Advantages.
- Limitations.
- Relevant formula, where applicable.

### Acceptance Criteria

- All five algorithms have reference information.
- Explanations match actual implementation behavior.
- HRRN includes its response ratio formula.
- Round Robin explains Time Quantum.
- SRTF explains preemption.

---

# 7. User Flows

## Flow 1: Basic Simulation

1. User opens OS Lab.
2. User navigates to CPU Scheduling Lab.
3. User creates or loads a process dataset.
4. User selects a scheduling algorithm.
5. User configures required parameters.
6. User starts Full Simulation.
7. Application displays Gantt Chart.
8. Application displays performance metrics.

## Flow 2: Step-by-Step Learning

1. User loads a dataset.
2. User selects an algorithm.
3. User selects Step-by-Step Mode.
4. User advances to the next simulation state.
5. Application updates the timeline.
6. Application updates Ready Queue and process states.
7. Application displays the scheduling decision explanation.
8. User can move backward, forward, pause, or reset.

## Flow 3: Algorithm Comparison

1. User opens Comparison Workspace.
2. User selects or creates a dataset.
3. User configures Context Switch Overhead.
4. User configures RR Quantum.
5. User starts comparison.
6. Application executes all five algorithms.
7. Application displays comparison metrics.
8. User inspects individual algorithm results.

## Flow 4: Random Dataset

1. User opens Process Management.
2. User selects Random Generation.
3. User configures generation parameters.
4. Application generates a valid dataset.
5. User reviews or edits the processes.
6. User starts simulation.

## Flow 5: Preset Scenario

1. User opens Learning Scenarios.
2. User selects a scenario.
3. Application displays its description and learning objective.
4. User loads the dataset.
5. User selects an algorithm.
6. User executes the simulation.

## Flow 6: Export

1. User completes a simulation.
2. User selects Export.
3. User selects an available export format.
4. Application generates the file.
5. Browser downloads the result.

---

# 8. Business Logic and Rules

## 8.1 General Simulation Rules

- Time is represented using non-negative integer units.
- Arrival Time must be non-negative.
- Burst Time must be positive.
- Each process must have a unique PID.
- All algorithms receive the same normalized input model.
- Simulations must be deterministic.
- CPU execution must never exceed a process's remaining Burst Time.
- Every process must eventually complete under valid finite inputs.
- Idle periods must be explicitly represented.

## 8.2 Scheduling Semantics

### FCFS

Select the earliest-arriving available process.

### SPN

At every scheduling decision, select the ready process with the smallest original Burst Time.

### HRRN

At every scheduling decision, calculate the response ratio of each ready process and select the highest ratio.

### SRTF

At every scheduling decision, select the ready process with the smallest remaining Burst Time.

### Round Robin

- Maintain a FIFO Ready Queue.
- Execute the front process for up to one Quantum.
- If incomplete, return it to the queue's end.
- Continue until all processes complete.

## 8.3 Deterministic Tie-Breaking

**[NEEDS DECISION]**

The following policies are recommended but must be approved before implementation:

- Primary tie-breaker: Earlier Arrival Time.
- Secondary tie-breaker: PID ordering.
- SRTF: Preserve the currently running process when remaining times are equal.
- RR: Processes arriving at a quantum boundary enter the Ready Queue before the preempted process is requeued.

The implementation must not rely on accidental array ordering or browser behavior.

## 8.4 Simulation Architecture Requirements

Simulation state must be independent of the visual presentation.

The engine must provide enough information to support:

- Complete simulation.
- Step-by-step execution.
- Previous Step.
- Ready Queue visualization.
- Gantt Chart generation.
- Event Log.
- Metrics calculation.

Simulation results should use a shared, documented data contract.

---

# 9. MVP Scope

The first release includes:

| Feature | MVP |
|---|---|
| Process Management | Yes |
| Manual Dataset Creation | Yes |
| Random Dataset Generation | Yes |
| Preset Scenarios | Yes |
| FCFS | Yes |
| SPN | Yes |
| HRRN | Yes |
| Round Robin | Yes |
| SRTF | Yes |
| Configurable RR Quantum | Yes |
| Optional Context Switch Overhead | Yes |
| Full Simulation | Yes |
| Step-by-Step Simulation | Yes |
| Previous / Next Controls | Yes |
| Gantt Chart | Yes |
| Ready Queue Visualization | Yes |
| Process State Visualization | Yes |
| Event Log | Yes |
| Performance Metrics | Yes |
| Algorithm Comparison | Yes |
| CSV / Image Export | Format confirmation required |
| Algorithm Reference | Yes |

## 9.1 Platform Requirements

- Web application.
- English interface.
- Professional and minimal visual direction.
- Responsive desktop and mobile layouts.
- Client-side simulation.
- No authentication required.
- No backend required for V1.
- No persistent database required for V1.

---

# 10. Out of Scope

The following features are explicitly deferred.

## Future Operating Systems Modules

- Memory Management.
- Paging and Segmentation.
- Page Replacement Algorithms.
- Process Synchronization.
- Mutex and Semaphore.
- Producer-Consumer.
- Readers-Writers.
- Deadlock Detection.
- Banker's Algorithm.
- Disk Scheduling.
- Virtual Memory.

## Future Platform Features

- User Accounts.
- Authentication.
- Backend Services.
- Persistent Cloud Storage.
- User Profiles.
- Learning Progress Tracking.
- Instructor Dashboard.
- Classroom Management.
- Multiplayer Collaboration.
- Leaderboards.

## Future Intelligent Features

- AI Tutor.
- AI-generated exercises.
- Natural-language simulation explanations.
- Automated answer evaluation.

These features must not be implemented as part of V1 without explicit approval.

---

# 11. Non-Functional Requirements

## 11.1 Performance

- Small and medium datasets must simulate without noticeable delay.
- Step-by-step transitions must remain responsive.
- Visualization updates must not block simulation calculations.
- The application must not require a network request for local simulation execution.

## 11.2 Reliability

- Identical inputs and configurations must produce identical results.
- Invalid datasets must be rejected before execution.
- Simulation state must remain consistent when navigating backward and forward.
- Algorithm results must be independently testable.

## 11.3 Maintainability

- Scheduling algorithms must be independent of React components.
- Metrics calculations must be separate from scheduling implementations.
- Visualization components must consume standardized simulation data.
- Shared types must be defined centrally.
- New algorithms should be addable without rewriting existing algorithms.

## 11.4 Usability

- Interface language must be English.
- The application must have a professional, minimal interface.
- Important information must be visually distinguishable.
- Simulation controls must be understandable.
- Errors must provide actionable feedback.

## 11.5 Accessibility

- Interactive controls must be keyboard accessible.
- Text and interface elements must maintain sufficient contrast.
- Process states must not be communicated using color alone.
- Important charts must provide textual information.

## 11.6 Browser Compatibility

The application should support modern versions of:

- Chrome.
- Firefox.
- Edge.
- Safari.

---

# 12. Acceptance Criteria — MVP Completion

The MVP is ready for release only when all of the following conditions are satisfied.

### Scheduling Engine

- [ ] All five algorithms work correctly.
- [ ] Preemptive and non-preemptive behavior is correct.
- [ ] Arrival Times are respected.
- [ ] Idle periods are handled.
- [ ] RR Quantum is configurable.
- [ ] Context Switch Overhead is correctly handled.

### Process Management

- [ ] Manual creation works.
- [ ] Editing and deletion work.
- [ ] Validation works.
- [ ] Random generation works.
- [ ] Presets work.

### Simulation

- [ ] Full Simulation works.
- [ ] Step-by-Step works.
- [ ] Previous and Next work.
- [ ] Reset works.
- [ ] Play and Pause work.
- [ ] Scheduling explanations are accurate.

### Visualization

- [ ] Gantt Chart is correct.
- [ ] Ready Queue is synchronized.
- [ ] Process states are synchronized.
- [ ] Event Log is accurate.

### Metrics and Comparison

- [ ] All process metrics are correct.
- [ ] All system metrics are correct.
- [ ] All five algorithms can be compared.
- [ ] Comparison uses identical input datasets.

### Export

- [ ] Approved export formats work.
- [ ] Exported results match simulation results.

### Quality

- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] End-to-end critical flows pass.
- [ ] No critical runtime errors remain.
- [ ] Responsive layouts work.

---

# 13. Resolved Decisions

All previously unresolved decisions have been approved and finalized:

| ID | Topic | Status | Approved Policy |
|---|---|---|---|
| D-01 | Tie-breaking rules | APPROVED | Primary: earlier Arrival Time; Secondary: PID natural/lexicographical order; SRTF preserves currently running process when remaining times are equal. |
| D-02 | RR arrival handling at quantum boundaries | APPROVED | Processes arriving at a quantum boundary enter the Ready Queue before the preempted process is requeued. |
| D-03 | Context Switch initial dispatch policy | APPROVED | No context switch overhead on initial dispatch (start/Idle to first process). |
| D-04 | Context Switch behavior when CPU becomes idle | APPROVED | Overhead applies only on direct process-to-process switches (P_a -> P_b where P_a != P_b), not when entering or leaving Idle. |
| D-05 | Scheduling decisions during Context Switch Overhead | APPROVED | Next process is selected when the context switch begins and starts executing once the switch completes (no mid-switch re-selection). |
| D-06 | CPU Utilization measurement interval | APPROVED | Total simulation span [0, max(CT)] from time 0 to the final process completion. |
| D-07 | Throughput measurement interval | APPROVED | Total simulation span [0, max(CT)] from time 0 to the final process completion. |
| D-08 | Export formats and contents | APPROVED | CSV (process inputs, per-process metrics, system metrics summary) and PNG (complete Gantt Chart image). |
| D-09 | Time unit presentation and display precision | APPROVED | Integer time units; average metrics formatted to 2 decimal places; percentages formatted to 1–2 decimal places. |

These decisions must be reflected in implementation tests.

---

# 14. Final Product Definition

OS Lab V1 is a client-side educational CPU Scheduling Simulator that allows computer science students to create process datasets, experiment with five scheduling algorithms, inspect their execution step by step, visualize scheduling behavior, calculate performance metrics, and compare algorithm performance.

The product prioritizes correctness, educational clarity, and extensibility.

The initial release must remain focused on CPU Scheduling.

Future Operating Systems modules will build on the architectural foundation established by this release.