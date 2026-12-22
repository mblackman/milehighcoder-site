---
title: Octarine Engine
description: A data-oriented C++20 2D game engine powered by an archetype ECS, SDL3 GPU rendering, and Lua scripting.
subdir: Project
repo: https://github.com/Octarine-Club/octarine-engine
splash: /images/projects/octarine-engine-splash.png
activeDevelopment: true
date: 2025-09-02
type: personal-project
category: engines-games
featured: true
featuredOrder: 1
role: "Engine Architect"
status: "Active Development"
hidden: false
noindex: true
tech:
  - C++20
  - CMake
  - SDL3
  - Lua
  - ImGui
---

Octarine Engine is a custom, data-oriented 2D game engine written in modern C++20 to power full game projects with predictable frame times, low runtime bloat, and fast iteration loops.

Built around a chunked, archetype-based Entity-Component-System (ECS), the engine keeps bulk simulation cache-friendly in native C++ while exposing ergonomic gameplay scripting in Lua and real-time inspection through Dear ImGui developer tooling.

## Architecture Highlights

- **Archetype-Based ECS:** Groups entities sharing the same component signature into memory-contiguous SoA chunks for fast linear iteration and deferred structural mutations via command buffers.
- **SDL3 Platform & GPU Layer:** Uses SDL3 for cross-platform windowing, input, audio, and modern GPU rendering pipelines with custom shader support.
- **C++ / Lua Interop (`sol2`):** Keeps hot simulation loops in C++ while allowing gameplay systems, UI bindings, and scenario tests to iterate rapidly in Lua.
- **Built-In Developer Tooling (`ImGui` + `spdlog`):** Ships with in-engine debug overlays, entity/component inspectors, telemetry watches, and structured logging for deterministic headless verification.
- **Math & Core (`GLM` + `CMake`):** Clean static-library layering separating core ECS, assets, renderer, simulation systems, and Lua bindings.
