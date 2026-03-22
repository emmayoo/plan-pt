# Product Overview

This is a productivity app that generates daily plans from templates and previous tasks.

## Core Concepts

### Template

- The **series root**: every task belongs to exactly one template via `templateId`.
- Holds defaults: category, color, base name (tasks may override title).
- **Schedule**: each template can define **weekdays** (0=Sun … 6=Sat) and/or **every day (`매일`)**. On entering **Today**, templates that match **today’s weekday** form a **preview / auto-suggested** set (checked by default). Users can uncheck before generating.
- **Creating a task always implies a template**:
  - Catalog template → task uses that template id.
  - Copy from yesterday → same `templateId` as yesterday’s instance.
  - Ad-hoc new task → new template id (new series).

### Task

- `templateId`: required; groups instances for stats (title is independent).
- status: pending, in_progress, done, canceled
- optional time
- **Soft delete only**: remove from active UI with `deletedAt` (or equivalent); no hard delete of rows that participate in history.

### Dedup (same lineage)

- If the same `templateId` would be added from **both** “yesterday” and “template (+)” (or auto-schedule), **only one task** is created for that day.
- Merge priority when building today’s list: **yesterday selection (title)** → **manual template queue** → **auto-scheduled template** (fills remaining ids).

### Today Flow

- **No tasks yet**:
  - Show **auto-suggested** rows for templates that match today’s schedule (toggleable).
  - **Yesterday**: rows whose `templateId` is **already covered** by a checked auto-suggested template are **disabled** (same parent); uncheck auto first to add from yesterday instead.
  - **Template + queue**: cannot queue a template id that is already included (auto checked or already in queue).
- Generate applies dedup and soft-delete rules in the data layer later.

### Timer

- manually started
- does not automatically complete task

### Reflection

- daily text-based reflection
