---
name: riwi-stages-icons-contract
description: >-
  Exact backend contract for Riwi Onboarding stages CRUD, drag-and-drop ordering,
  CJY-24 stage detail panel metadata (filter description, estimated response time,
  update date, next step), learner progress state machine, and permanent custom icon
  library. Use when building stage management, progress, or icon storage APIs.
---

# Stages, Progress & Custom Icons Contract

This skill covers `src/data/onboardingData.js`, `src/data/customIcons.js`, `src/views/AdminEtapas.jsx`, `src/components/StageForm.jsx`, `src/components/StageDetailPanel.jsx`, `src/views/MiProgreso.jsx`, and `src/components/RouteProgressModal.jsx`.

## Required Endpoints

### Stages & Reordering
| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/stages` | Authenticated | List ordered stages (`?activeOnly=true` for learners; all stages for admin) |
| `POST` | `/api/v1/admin/stages` | `admin` | Create a stage at `targetOrder` and normalize `order` `1..N` |
| `PUT` | `/api/v1/admin/stages/:stageId` | `admin` | Update stage fields & optionally move to `targetOrder`; refresh `updatedAt` |
| `PATCH` | `/api/v1/admin/stages/:stageId/active` | `admin` | Toggle `isActive` (`{ "isActive": boolean }`); refresh `updatedAt` |
| `POST` | `/api/v1/admin/stages/:stageId/duplicate` | `admin` | Duplicate stage right after source stage (`source.order + 1`, `systemKey: null`) |
| `PATCH` | `/api/v1/admin/stages/reorder` | `admin` | Persist new full order (`{ "orderedStageIds": ["id1", "id2", ...] }`) from vertical or horizontal drag-and-drop |
| `DELETE` | `/api/v1/admin/stages/:stageId` | `admin` | Delete stage and re-normalize remaining orders `1..N` |
| `POST` | `/api/v1/admin/stages/reset` | `admin` | Restore the 3 default Riwi stages (must **not** delete saved custom icons!) |

### Learner Progress
| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/learners/me/progress` | Authenticated | Return `completedStageIds`, `stageUpdatedAtMap`, and exam breakdown (`logic`, `english`) |
| `POST` | `/api/v1/learners/me/progress/stages/:stageId/complete` | Authenticated | Mark stage completed (enforcing sequential unlock rules) and stamp `stageUpdatedAtMap[stageId]` |

### Permanent Custom Icon Library
| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/icons` | Authenticated | Return all permanently saved custom icons so both admin and learner views can render them |
| `POST` | `/api/v1/admin/icons` | `admin` | Upload & permanently save an icon (`multipart/form-data` with `file` + optional `label`), sanitize SVG or optimize raster |
| `DELETE` | `/api/v1/admin/icons/:iconId` | `admin` | Remove a custom icon from the library (stages referencing it fall back safely to `"clipboard-list"`) |

## Key Invariants

1. **CJY-24 Stage Detail Panel fields** MUST always be returned on every stage:
   - `description` (filter description, 10–360 chars)
   - `estimatedResponseTime` (string, e.g. `"24 a 48 horas hábiles"`, max 60 chars)
   - `updatedAt` (ISO-8601 timestamp)
   - `nextStep` (string, highlighted "Next Step" card copy, max 220 chars)
2. **Sequential unlock logic:** Among active stages (`isActive === true`), stages in `completedStageIds` have status `"completed"`, the **first** non-completed stage is `"active"`, and all subsequent stages are `"locked"`.
3. **Permanent custom icons:** `stage.icon` accepts either a built-in Lucide ID (`"clipboard-list"`, `"file-up"`, `"pen-tool"`, `"code"`, `"book-open"`, `"users"`, `"calendar"`, `"briefcase"`, `"award"`, `"check-circle"`), a custom icon ID (`"custom-icon-..."`), or an image URL/data URL. Resetting stages must never wipe custom icons.

## Full Schemas & Validation Rules

Read [stages-schemas.md](./references/stages-schemas.md) for full JSON payloads, built-in enums, and field length constraints.
