# Documents JSON Schemas

## 1. Document Metadata (`DocumentDTO`)

```json
{
  "id": "doc-identity-m9z4a-k81f",
  "slotId": "identity",
  "isRequired": true,
  "title": "Documento de identidad",
  "fileName": "cedula_milton_ortega.pdf",
  "mimeType": "application/pdf",
  "extension": "pdf",
  "sizeBytes": 482910,
  "uploadedAt": "2026-12-27T15:35:00.000Z",
  "submittedAt": null,
  "reviewedAt": null,
  "reviewedBy": null,
  "reviewReason": "",
  "status": "uploaded",
  "notes": "",
  "ownerEmail": "milton.ortega@riwi.io",
  "ownerName": "Milton Ortega",
  "ownerDocument": "CC 1000123456"
}
```

### Status Enum (`status`)
- `"uploaded"` — File stored by learner, not yet submitted for staff review.
- `"in_review"` — Submitted by learner; awaiting Riwi staff validation (24–48 business hours).
- `"approved"` — Validated and approved by Riwi staff.
- `"rejected"` — Rejected by staff; learner must replace the file (include reason in `reviewReason`).

## 2. Upload Document

**`POST /api/v1/learners/me/documents`** (`Content-Type: multipart/form-data`)

Form fields:
- `file` (binary, required, `1 B .. 10 MB`)
- `slotId` (string, required: `"identity" | "diploma" | "resume" | "extra"`)
- `customTitle` (string, optional, max 60 chars; used when `slotId === "extra"`)
- `notes` (string, optional, max 240 chars)

Response (`201 Created`): returns `DocumentDTO`.

## 3. List Learner Documents

**`GET /api/v1/learners/me/documents`**

Response (`200 OK`):
```json
{
  "documents": [
    {
      "id": "doc-identity-m9z4a-k81f",
      "slotId": "identity",
      "isRequired": true,
      "title": "Documento de identidad",
      "fileName": "cedula_milton_ortega.pdf",
      "mimeType": "application/pdf",
      "extension": "pdf",
      "sizeBytes": 482910,
      "uploadedAt": "2026-12-27T15:35:00.000Z",
      "submittedAt": null,
      "reviewedAt": null,
      "reviewedBy": null,
      "reviewReason": "",
      "status": "uploaded",
      "notes": "",
      "ownerEmail": "milton.ortega@riwi.io",
      "ownerName": "Milton Ortega",
      "ownerDocument": "CC 1000123456"
    }
  ],
  "summary": {
    "requiredCompleted": 1,
    "requiredTotal": 3,
    "allRequiredUploaded": false,
    "hasRejected": false,
    "rejectedCount": 0,
    "missingSlots": ["diploma", "resume"],
    "totalBytes": 482910,
    "submitted": false
  }
}
```

## 4. Submit Documents for Validation

**`POST /api/v1/learners/me/documents/submit`**

Response (`200 OK`):
```json
{
  "ok": true,
  "submittedAt": "2026-12-27T15:40:00.000Z",
  "completedStageId": "stage-docs",
  "unlockedStageId": "stage-contract",
  "documentsUpdated": 3
}
```

## 5. Download / Inline Preview

**`GET /api/v1/learners/me/documents/:docId/content?disposition=inline|attachment`**
- Must verify the requesting user owns `docId` (or has role `"admin"`).
- Return `Content-Type` matching `mimeType` and `Content-Disposition: inline; filename="..."` (for PDF/image preview modal) or `attachment; filename="..."` (for downloads).
- Only PDF (`application/pdf`) and images (`image/png`, `image/jpeg`, `image/webp`) are rendered in the inline preview modal; Word files (`doc`, `docx`) trigger direct download.

## 6. Admin Review Endpoints (`/admin/documentos`)

### List Documents Grouped by User — `GET /api/v1/admin/documents`
Response (`200 OK`):
```json
{
  "users": [
    {
      "ownerEmail": "milton.ortega@riwi.io",
      "ownerName": "Milton Ortega",
      "ownerDocument": "CC 1000123456",
      "counts": {
        "total": 3,
        "pending": 2,
        "approved": 1,
        "rejected": 0,
        "requiredUploaded": 3
      },
      "latestActivityAt": "2026-12-27T15:40:00.000Z",
      "documents": []
    }
  ]
}
```

### Approve or Reject Document — `PATCH /api/v1/admin/documents/:docId/review`
Request:
```json
{
  "status": "rejected",
  "reviewReason": "Imagen borrosa o ilegible. Sube ambas caras en buena resolución."
}
```
Response (`200 OK`): updated `DocumentDTO` with `status`, `reviewReason`, `reviewedAt`, `reviewedBy`. When `status === "rejected"`, backend removes `stage-docs` from the learner's `completedStageIds`.
