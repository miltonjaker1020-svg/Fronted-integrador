---
name: riwi-backend-contract
description: >-
  Master backend integration guide for the Riwi Onboarding (CoderJourney) frontend.
  Use this skill whenever designing, implementing, or modifying backend APIs, database
  models, or DTOs that serve the Riwi Onboarding frontend.
---

# Riwi Onboarding — Master Backend Contract

Use this skill as the entry point for all backend work serving the Riwi Onboarding React frontend. Currently the frontend persists state locally (`localStorage` + `IndexedDB`) using clean domain modules; every module maps directly to a REST API domain below.

## Domain Skill Index

Load the specific domain skill before writing controllers, DTOs, or database migrations:

1. **Authentication & Sessions (Learner OTP + Admin Login):**
   Read [riwi-auth-otp-contract](../riwi-auth-otp-contract/SKILL.md)
2. **Stages CRUD, Reordering, Stage Detail Panel (CJY-24), Learner Progress & Custom Icons:**
   Read [riwi-stages-icons-contract](../riwi-stages-icons-contract/SKILL.md)
3. **Document Uploads, Storage, Preview/Download & Validation:**
   Read [riwi-documents-contract](../riwi-documents-contract/SKILL.md)

## Quick Architecture & Conventions

See [api-overview.md](./references/api-overview.md) for the complete frontend-to-backend mapping table, standard error envelope, CORS/multipart rules, and RBAC matrix.

### Mandatory Rules for All Endpoints

1. **Field naming:** The frontend uses **camelCase** JSON properties across all views and stores (`estimatedMinutes`, `estimatedResponseTime`, `updatedAt`, `nextStep`, `isRequired`, `isActive`, `slotId`, `sizeBytes`, `uploadedAt`, etc.). Return camelCase JSON directly so frontend integration requires zero adapter boilerplate.
2. **Timestamps:** Always serialize dates as ISO-8601 UTC strings (e.g. `"2026-12-27T15:30:00.000Z"`). The frontend formats them in `es-CO` via `formatUpdateDate`.
3. **Error format:** Always return `{ "ok": false, "code": "<MACHINE_CODE>", "error": "<Mensaje claro en español>" }` on `4xx`/`5xx` responses so UI alerts can render `error` directly and branch on `code`.
4. **Roles:** Enforce strict RBAC with two roles: `"learner"` and `"admin"`. Every `/api/v1/admin/*` route must return `401` if unauthenticated and `403` with `code: "FORBIDDEN_ROLE"` if role !== `"admin"`.
5. **Sequential stage order:** Stage orders are 1-indexed contiguous integers (`1..N`) with no gaps or duplicates after create, edit, delete, or drag-and-drop reorder.
