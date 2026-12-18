# OS Lab — Product Requirements Document

**Version:** 2.0  
**Status:** V1 Complete (CPU Scheduling) · V2 Specification Approved (Memory Management, Deadlock, Process Synchronization)  
**Product Type:** Web Application  
**Primary Language:** English  
**Target Platform:** Desktop and Mobile Web

---

# 1. Project Overview

## 1.1 Product Name

OS Lab

## 1.2 Product Description

OS Lab is an interactive educational web application designed to help computer science students understand Operating Systems concepts through simulation, visualization, and experimentation.

**Version 1.0 (Completed)** established the architectural foundation and delivered the **CPU Scheduling** module (FCFS, SPN, HRRN, Round Robin, SRTF).

**Version 2.0** expands OS Lab into a unified, multi-module Operating Systems learning platform by adding three core OS modules while preserving V1 CPU Scheduling intact:

1. **Memory Management** (Page Replacement & Contiguous Memory Allocation)
2. **Deadlock** (Banker's Algorithm, Resource Allocation Graph & Detection, Four Coffman Conditions Prevention)
3. **Process Synchronization** (Critical Section & Race Condition, Producer-Consumer, Readers-Writers, Dining Philosophers with Deterministic Playback and Manual Thread Interleaving)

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
- Professional and minimal visual direction (Dark and Light themes).
- Responsive desktop and mobile layouts.
- Client-side simulation.
- No authentication required.
- No backend required.
- No persistent database required.

---

# 9B. Version 2.0 Functional Requirements

V2 preserves all V1 CPU Scheduling requirements (`FR-01` through `FR-14`) without breaking existing routes or behavior, and introduces the following requirements.

## FR-15: Multi-Module Platform Shell, Dashboard, and Unified Learn Hub

### Requirements

- Upgrade the application shell to a modular sidebar navigation:
  - **Overview:** `Dashboard` (`/`) — unified multi-module hub with quick-launch cards and concise module summaries for all four OS Labs.
  - **OS Labs:** `CPU Scheduling` (`/scheduling`), `Memory Management` (`/memory`), `Deadlock` (`/deadlock`), `Process Synchronization` (`/synchronization`).
  - **Explore & Learn:** `Scheduling Comparison` (`/comparison`), `Learning Scenarios` (`/scenarios`), `Reference` (`/reference`).
- Each new lab (`/memory`, `/deadlock`, `/synchronization`) organizes its sub-labs via clear internal tabs.
- Upgrade the top header to be **context-aware**, displaying live summary badges for the currently active module (e.g., active algorithm/frame count in Memory, Safe/Unsafe state in Deadlock, active problem/mode in Synchronization) alongside the Dark/Light theme toggle.
- Upgrade `/scenarios` and `/reference` to support all four OS modules with module filter tabs (`All`, `CPU Scheduling`, `Memory`, `Deadlock`, `Synchronization`). Loading a scenario from `/scenarios` navigates directly to the relevant lab and tab with the dataset preloaded.

### Acceptance Criteria

- All V1 routes continue to function without regression.
- Users can navigate seamlessly across all four OS modules on desktop and mobile.
- Header status badges dynamically reflect the active module.
- Unified Scenarios and Reference pages accurately filter and load content for all four modules.

---

## FR-16: Memory Management — Page Replacement

### Supported Algorithms (5)

1. **FIFO** — First-In, First-Out.
2. **Optimal (OPT / Belady)** — Replaces the page that will not be used for the longest period in the future.
3. **LRU** — Least Recently Used.
4. **Clock (Second Chance)** — Circular frame buffer with reference bit (`R = 0 | 1`) and moving clock hand pointer.
5. **LFU** — Least Frequently Used (with LRU tie-breaking among equally infrequent pages).

### Requirements

- Configurable **Frame Count** (integer, `1` to `10`) and **Page Reference String** (comma/space-separated non-negative integers).
- Random Reference String Generator (configurable length, page range, locality/working-set bias option).
- Full and deterministic **Step-by-Step Simulation** (`Play`, `Pause`, `Next Step`, `Previous Step`, `Reset`, `Speed`).
- Visual **Frame Table Grid** showing frame contents at every step, **Page Hit** vs **Page Fault** badges, victim page evicted, Clock hand position & reference bits (for Clock), and frequency counts (for LFU).
- Decision explanation panel explaining *why* a hit occurred or *which* page was evicted and why.
- Metrics: Total References, Page Faults, Page Hits, Fault Rate (%), Hit Ratio (%).
- **Algorithm Comparison**: Run all 5 algorithms on the identical reference string and frame count, comparing metrics in a table and bar chart.
- **Belady's Anomaly Explorer**: Chart plotting **Page Faults vs. Frame Count** (`1..maxFrames`) across FIFO, LRU, and OPT, visually highlighting frame increments where FIFO faults increase.
- Export: CSV (step-by-step frame table & metrics summary) and PNG (Belady / comparison chart or frame grid).

### Acceptance Criteria

- All 5 algorithms produce mathematically correct, deterministic results matching textbook definitions.
- Belady's Anomaly preset (`1,2,3,4,1,2,5,1,2,3,4,5` for 3 vs 4 frames in FIFO) reproduces 9 faults at 3 frames and 10 faults at 4 frames.
- Step-by-step forward/backward navigation restores exact frame, reference-bit, clock-hand, and frequency states.

---

## FR-17: Memory Management — Contiguous Memory Allocation

### Supported Algorithms (4)

1. **First Fit** — First free hole large enough from the start of memory.
2. **Best Fit** — Smallest free hole large enough.
3. **Worst Fit** — Largest free hole.
4. **Next Fit** — First free hole large enough starting from the last allocation pointer (wrapping around).

### Requirements

- Configurable **Total Memory Size** (positive integer, e.g. KB) and an ordered **Workload of Operations** (`Allocate(PID, size)` and `Deallocate(PID)`), plus ability to edit/reorder/add/remove operations.
- Automatic **Adjacent Hole Coalescing** immediately upon `Deallocate`.
- Explicit **Compaction** operation (can be triggered manually or as a workload step) that consolidates all free holes into a single contiguous free block at the high-address end while preserving allocated process order.
- Interactive **SVG Memory Map** showing proportional address ranges, allocated process blocks (with consistent colors and address bounds), free holes, and failure indicators when an allocation fails due to insufficient contiguous space (External Fragmentation).
- Full and **Step-by-Step Simulation** (`Play`, `Pause`, `Next Step`, `Previous Step`, `Reset`, `Speed`) with decision explanations.
- Metrics: Allocated Memory, Free Memory, Memory Utilization (%), Number of Free Holes, Largest Free Hole, **External Fragmentation** (total free memory when a request fails or `1 - (largestHole / totalFree)` when free > 0), and Allocation Success Rate (%).
- **Algorithm Comparison**: Compare all 4 allocation strategies on the identical workload.
- Random Workload Generator & Preset Scenarios (including External Fragmentation & Compaction demo).
- Export: CSV (allocation trace & metrics) and PNG (SVG Memory Map).

### Acceptance Criteria

- All 4 strategies allocate into the exact deterministic hole per their policy.
- Adjacent free holes coalesce immediately on free; Compaction eliminates external fragmentation without losing allocated blocks.
- Memory address invariants hold at every step (no overlapping blocks, sum of block sizes equals Total Memory Size).

---

## FR-18: Deadlock — Banker's Algorithm (Avoidance)

### Requirements

- Configurable number of **Processes** (`1..8`) and **Resource Types** (`1..5`).
- Editable **Allocation Matrix**, **Max Matrix**, and **Available Vector** (or Total Resources vector with auto-derived Available).
- Automatically computed **Need Matrix** (`Need[i][j] = Max[i][j] - Allocation[i][j]`), with inline validation rejecting negative `Need` or negative `Available`.
- **Step-by-Step Safety Algorithm**:
  - Tracks `Work` vector, `Finish[]` boolean flags, candidate process evaluated, element-wise `Need[i] <= Work` check, and incremental **Safe Sequence**.
  - Clearly identifies **Safe State** (with valid Safe Sequence) or **Unsafe State** (with remaining unfinished processes and why they cannot proceed).
  - Full `Play / Pause / Next / Previous / Reset` navigation.
- **Resource Request Simulator**:
  - User selects a process `P_i` and enters a `Request` vector.
  - Step-by-step validation: (1) `Request <= Need[i]` (else error: exceeded max claim), (2) `Request <= Available` (else must wait), (3) Tentative allocation (`Available -= Request`, `Allocation[i] += Request`, `Need[i] -= Request`) + Safety Check.
  - Displays final outcome: **Granted** (with option to commit state) or **Denied & Rolled Back** (unsafe state).
- Random Valid State Generator & Preset Scenarios (Classic Silberschatz Safe State, Unsafe State, Granted Request, Denied Unsafe Request).
- Export: CSV (matrices, Work/Finish trace, Safe Sequence).

### Acceptance Criteria

- Safety Algorithm and Resource Request Algorithm strictly follow Dijkstra's Banker's Algorithm specification.
- Invalid matrices (`Allocation > Max` or negative values) are prevented from executing.
- Step-by-step navigation accurately restores `Work`, `Finish`, and `Safe Sequence` at every step.

---

## FR-19: Deadlock — Resource Allocation Graph (RAG) & Deadlock Detection

### Requirements

- Interactive **SVG Resource Allocation Graph**:
  - **Process Nodes** (circles) and **Resource Nodes** (rectangles with visible instance dots representing `totalInstances`).
  - Directed edges: **Request Edge** (`P -> R`) and **Assignment Edge** (`R -> P`, bounded by resource instance count).
  - Interactive controls to add/remove processes, add/remove resources (with configurable instance count `1..5`), and add/remove Request or Assignment edges.
- **Deadlock Detection Engine**:
  - Automatically determines whether all resources are single-instance (uses **Wait-For / Cycle Detection**) or multi-instance (uses **Matrix-Based Multi-Instance Deadlock Detection Algorithm**).
  - Highlights detected **Cycles** and **Deadlocked Processes** directly on the SVG graph and provides a step-by-step reduction/detection trace.
  - Explicitly distinguishes **Cycle without Deadlock** (e.g., multi-instance resource where another process holds an instance and can finish to break the cycle) from **True Deadlock**.
- Preset Scenarios: Simple Circular Wait (Single-Instance Deadlock), Multi-Instance Safe Cycle (No Deadlock), Multi-Instance True Deadlock.
- Export: PNG (RAG SVG diagram) and CSV (detection matrices & deadlocked process list).

### Acceptance Criteria

- Single-instance cycle accurately flags deadlock; multi-instance cycle without deadlock is accurately classified as **No Deadlock** with a clear explanation.
- Assignment edges cannot exceed a resource's total instance count.

---

## FR-20: Deadlock — Four Coffman Conditions (Prevention Explorer)

### Requirements

- Interactive educational lab covering the four necessary conditions for deadlock:
  1. **Mutual Exclusion**
  2. **Hold and Wait**
  3. **No Preemption**
  4. **Circular Wait**
- Demonstrates a concrete interactive deadlock scenario (e.g., 2–3 processes acquiring shared locks/resources) where all 4 conditions initially hold and cause deadlock.
- Users can toggle **prevention strategies** that break each individual condition (e.g., All-or-Nothing Atomic Acquisition for Hold & Wait, Resource Preemption/Rollback for No Preemption, Strict Resource Ordering `R1 < R2 < R3` for Circular Wait, Spooling/Sharable Read-Only mode for Mutual Exclusion) and step through the resulting deadlock-free execution.
- Displays practical OS trade-offs (throughput, starvation risk, feasibility) for breaking each condition.

### Acceptance Criteria

- Toggling any prevention rule updates the deterministic simulation trace to show how deadlock is prevented.
- Clear explanation links each toggle to the specific Coffman condition broken and its real-world OS trade-off.

---

## FR-21: Process Synchronization — Dual Execution Engine

### Requirements

- Pure, deterministic concurrency simulation engine independent of React and timers.
- Models threads/processes executing discrete **atomic instructions** (e.g., `LOAD`, `ADD`, `STORE`, `WAIT(sem)`, `SIGNAL(sem)`, `LOCK(mutex)`, `UNLOCK(mutex)`, `ENTER_CS`, `EXIT_CS`, `PRODUCE`, `CONSUME`, `READ`, `WRITE`, `PICK_FORK`, `PUT_FORK`).
- Tracks per-thread Program Counter (`pc`), thread state (`Ready`, `Running`, `Blocked`, `Completed`), local registers, shared variables, Semaphore values & FIFO wait queues, Mutex owner & wait queue, and violation/anomaly flags (**Race Condition / Lost Update**, **Mutual Exclusion Violation**, **Deadlock**, **Starvation Warning**).
- Supports **two seamless execution modes** over the same reversible history stack:
  1. **Deterministic Auto/Step Playback:** Executes a deterministic schedule (Round-Robin or curated educational interleaving designed to demonstrate a race condition, deadlock, or starvation) with `Play`, `Pause`, `Next Step`, `Previous Step`, `Reset`, and `Speed`.
  2. **Manual Thread Interleaving ("Be the OS Scheduler"):** At any point, the user can click **"Step [Thread]"** on any `Ready` thread to execute its next atomic instruction, pushing the new state onto the history stack so `Previous Step` and `Reset` always work cleanly.

### Acceptance Criteria

- Every step is 100% deterministic and reversible via `Previous Step`.
- Blocked threads cannot be stepped until unblocked by a `SIGNAL` / `UNLOCK` operation.
- Deadlock (all incomplete threads blocked simultaneously) and Race Condition (lost update or concurrent critical section entry) are automatically detected and surfaced in the UI.

---

## FR-22: Process Synchronization — Four Classic Problems

### Supported Problems (4)

1. **Critical Section & Race Condition (Unsynchronized vs. Mutex):**
   - Two or more threads incrementing a shared `counter` via `LOAD reg, counter` → `ADD reg, 1` → `STORE counter, reg`.
   - Toggle **Mutex Protection** OFF (demonstrates interleaved Lost Update where expected `counter = 2` ends up `1`) vs ON (guarantees mutual exclusion and exact final value).
2. **Producer-Consumer (Bounded Buffer):**
   - Configurable buffer capacity (`2..6`), number of Producers and Consumers.
   - Visual **SVG Circular Buffer** displaying slot occupancy, `in` / `out` pointers, and item IDs.
   - Live display of `mutex`, `empty`, and `full` semaphores with their counter values and FIFO Blocked Queues.
3. **Readers-Writers:**
   - Configurable Readers and Writers, active `readCount`, `mutex`, and `rwMutex`.
   - Policy toggle: **Readers-Preference** (demonstrates **Writer Starvation** when continuous readers arrive) vs **Fair (Turnstile / FIFO Queue)** preventing starvation.
4. **Dining Philosophers:**
   - Configurable `N` philosophers (`3..6`) rendered on an interactive **SVG Circular Table** showing each philosopher's state (`Thinking`, `Hungry`, `Eating`, `Blocked`) and each fork's owner.
   - Strategy toggle: **Naive** (all pick left fork then right fork → triggers classic circular **Deadlock**) vs **Asymmetric (Resource Hierarchy)** vs **Arbitrator (Waiter Semaphore `N-1`)** (both deadlock-free).

### Export & Educational Support

- Event Trace **CSV Export** (step, time, thread, instruction, shared state, semaphore states, anomalies).
- Visual Diagram **PNG Export** (Circular Buffer / Dining Philosophers SVG).
- Curated Preset Scenarios and Reference documentation for all 4 problems.

### Acceptance Criteria

- All 4 problems work in both Deterministic Playback and Manual Thread Interleaving modes.
- Naive Dining Philosophers reliably reproduces deadlock; Asymmetric and Arbitrator strategies prevent it.
- Unsynchronized Critical Section reliably reproduces Lost Update; Mutex prevents it.
- Readers-Preference can demonstrate Writer Starvation; Fair policy prevents it.

---

# 10. Out of Scope

The following features are explicitly deferred beyond V2.

## Future Operating Systems Modules (V3+)

- Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN, LOOK).
- Virtual Memory Paging & TLB Bit-Level Address Translation.
- File Systems & Inode Allocation.
- Priority Scheduling & MLFQ additions to CPU Scheduling.

## Future Platform Features

- User Accounts & Authentication.
- Backend Services & Persistent Cloud Storage.
- User Profiles, Learning Progress Tracking, & Leaderboards.
- Instructor Dashboard & Classroom Management.
- Multiplayer Collaboration.

## Future Intelligent Features

- AI Tutor & AI-generated exercises.
- Natural-language simulation explanations.
- Automated answer evaluation.

These features must not be implemented as part of V2 without explicit approval.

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
| D-10 | Page Replacement tie-breaking (OPT & LFU) | APPROVED | OPT: if multiple resident pages are never used again, evict the oldest loaded page (FIFO tie-breaker). LFU: if multiple resident pages share the minimum frequency, evict the least recently used (LRU tie-breaker). |
| D-11 | Clock (Second Chance) pointer movement | APPROVED | On a page hit, set `R = 1` without moving the clock hand. On a fault, scan from the hand: if `R = 1` set `R = 0` and advance; if `R = 0` evict, load new page with `R = 1`, and advance hand to the next frame. |
| D-12 | Contiguous Allocation Coalescing & Next Fit | APPROVED | Adjacent free holes coalesce immediately on `Deallocate`. Next Fit resumes search from the end address of the most recent allocation and wraps to address 0. Compaction places all allocated blocks contiguously starting at address 0 in existing address order and merges all free space at the top. |
| D-13 | External Fragmentation metric formula | APPROVED | `External Fragmentation (%) = totalFree === 0 ? 0 : ((totalFree - largestFreeHole) / totalFree) * 100`, reported alongside `Largest Free Hole` and `Failed Allocations` count. |
| D-14 | Banker's Algorithm deterministic ordering | APPROVED | Safety Algorithm scans unfinished processes in ascending PID order (`P0, P1, ...`) and selects the first process with `Need[i] <= Work`. |
| D-15 | RAG Deadlock Detection policy | APPROVED | When all resources have `totalInstances === 1`, run Wait-For Cycle Detection; when any resource has `totalInstances > 1`, run the standard Matrix-Based Multi-Instance Detection Algorithm (`Work = Available`, mark processes with `Request[i] <= Work` as finishable) so safe cycles are never falsely flagged as deadlocks. |
| D-16 | Synchronization Semaphore Queue ordering | APPROVED | Semaphores and Mutexes maintain strict FIFO wait queues so unblocking (`SIGNAL` / `UNLOCK`) is 100% deterministic. |

These decisions must be reflected in implementation tests.

---

# 14. Final Product Definition

OS Lab V2 is a client-side educational Operating Systems Laboratory covering four core OS domains — **CPU Scheduling**, **Memory Management**, **Deadlock**, and **Process Synchronization** — with deterministic step-by-step simulation engines, interactive SVG visualizations, algorithm comparisons, curated scenarios, reference guides, and CSV/PNG exports.

The product prioritizes algorithmic correctness, deterministic simulation behavior, educational clarity, and modular extensibility.