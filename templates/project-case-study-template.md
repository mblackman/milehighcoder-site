---
title: "Project Title"
description: "One-line summary of the system, constraints, and outcome."
subdir: Project
repo: https://github.com/mblackman/repo-name
demo:
splash: /images/projects/project-splash.png
date: 2026-01-01
endDate:
activeDevelopment: true
type: personal-project # personal-project | professional-project
category: engines-games # engines-games | tooling | experiments
featured: false
featuredOrder:
role: "Creator & Maintainer"
status: "Active Development"
summaryMetrics:
  - "Key metric or constraint (e.g. 25k entities @ 120 FPS)"
hidden: false
tech:
  - C++
  - SDL3
---

## 01 // Problem & Constraints

Describe the concrete engineering problem, target hardware/platform constraints, and why off-the-shelf alternatives were not enough.

## 02 // Architecture

Walk through the core subsystems, memory/data layout, and boundaries.

<figure class="diagram-frame">
  <img src="/images/projects/architecture-diagram.svg" alt="Subsystem architecture diagram" />
  <figcaption>FIG 01 // SUBSYSTEM DATA FLOW</figcaption>
</figure>

```cpp
// Keep code snippets short and illustrative of a key design decision.
```

## 03 // Trade-offs & Outcomes

- **What was deliberately omitted:** Scope cuts and why they kept the system lean.
- **What worked well:** Measurable performance, reliability, or workflow wins.
- **What I would change next:** Honest retrospective on remaining edges.
