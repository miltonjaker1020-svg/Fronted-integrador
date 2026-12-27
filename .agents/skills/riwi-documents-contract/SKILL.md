---
name: riwi-documents-contract
description: >-
  Exact backend contract for Riwi Onboarding document upload, storage, preview/download,
  and staff validation workflow (/app/documentos). Use when building multipart file
  upload endpoints, object storage integration, document listing, or stage-docs completion.
---

# Documents Upload & Validation Contract

This skill covers `src/data/documentsStore.js`, `src/views/Documentos.jsx` (`/app/documentos`), and `src/views/AdminDocumentos.jsx` (`/admin/documentos`).

## Required Endpoints

| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/learners/me/documents` | Authenticated | List all documents uploaded by the authenticated learner (newest first) |
| `POST` | `/api/v1/learners/me/documents` | Authenticated | Upload a file via `multipart/form-data` (`file`, `slotId`, optional `customTitle`, optional `notes`) |
| `GET` | `/api/v1/learners/me/documents/:docId/content` | Authenticated | Stream file bytes (`?disposition=inline` for PDF/image modal preview; `?disposition=attachment` for download) |
| `DELETE` | `/api/v1/learners/me/documents/:docId` | Authenticated | Delete uploaded document (and remove object from storage) |
| `POST` | `/api/v1/learners/me/documents/submit` | Authenticated | Submit uploaded required documents for staff review; transitions statuses to `"in_review"` and completes `stage-docs` |
| `GET` | `/api/v1/admin/documents` | `admin` | List all learner documents grouped by user (`?status=all|pending|approved|rejected&q=...`) for `/admin/documentos` |
| `PATCH` | `/api/v1/admin/documents/:docId/review` | `admin` | Staff approves (`"approved"`) or rejects (`"rejected"`) a document with required `reviewReason` on reject |

## Business Rules

1. **Three required slots (`REQUIRED_DOCUMENT_SLOTS`):**
   - `identity` — Documento de identidad (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`)
   - `diploma` — Certificado de estudios / Bachiller (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`)
   - `resume` — Hoja de vida actualizada (`.pdf`, `.doc`, `.docx`)
2. **Optional additional slot:**
   - `extra` — Documento adicional (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.doc`, `.docx`). Multiple `extra` documents are allowed per learner.
3. **Replacement semantics:**
   - Uploading to a required slot (`identity`, `diploma`, `resume`) when the learner already has a file in that slot **replaces** the previous file atomically (old file deleted from storage).
   - Uploading to `extra` **appends** a new document record.
4. **Size limit:** **10 MB** (`10485760` bytes) max per file; reject empty files (`size <= 0`).
5. **Pre-upload vs Submission:**
   - Learners MAY upload files at any time (even before completing `stage-exams`) so their files are saved permanently.
   - Calling `POST /api/v1/learners/me/documents/submit` requires:
     1. `stage-exams` completed (otherwise return `409` with `code: "EXAMS_NOT_COMPLETED"`).
     2. All 3 required slots uploaded (`identity`, `diploma`, `resume`; otherwise return `400` with `code: "MISSING_REQUIRED_DOCUMENTS"` and `missingSlots`).
   - On success: update non-approved learner documents to `status: "in_review"`, stamp `submittedAt`, mark `stage-docs` completed in learner progress, and unlock `stage-contract`.
6. **Admin Rejection Cascade:**
   - When an admin rejects a document (`status: "rejected"`), require a non-empty `reviewReason` (min 5 chars, max 240 chars) and stamp `reviewedAt` and `reviewedBy`.
   - Rejecting a document MUST mark `stage-docs` as **incomplete** (re-locking `stage-contract` if not yet signed) so `/app/documentos`, `/app/progreso`, and `/app/inicio` immediately alert the learner to re-upload the file.
   - When the learner uploads a replacement file to that slot, its status resets to `"uploaded"` with an empty `reviewReason`, allowing them to re-submit for validation.

## Full Schemas

Read [documents-schemas.md](./references/documents-schemas.md) for exact JSON shapes, MIME rules, and status transitions.
