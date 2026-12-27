# API Overview & Frontend-to-Backend Mapping

## Frontend Source-of-Truth Files

| Frontend File | Current Prototype Persistence | Target Backend API Prefix |
| --- | --- | --- |
| `src/auth/AuthContext.jsx`, `src/auth/authLogic.js` | `localStorage` / `sessionStorage` (`riwi_auth_session_v1`) | `/api/v1/auth/*` |
| `src/data/onboardingData.js`, `src/views/AdminEtapas.jsx` | `localStorage` (`riwi_onboarding_stages_v1`) | `/api/v1/stages`, `/api/v1/admin/stages/*` |
| `src/App.jsx`, `src/views/MiProgreso.jsx` | `localStorage` (`riwi_onboarding_progress_v1`) | `/api/v1/learners/me/progress/*` |
| `src/data/customIcons.js`, `src/components/StageForm.jsx` | `localStorage` (`riwi_onboarding_custom_icons_v1`) | `/api/v1/admin/icons/*`, `/api/v1/icons` |
| `src/data/documentsStore.js`, `src/views/Documentos.jsx`, `src/views/AdminDocumentos.jsx` | `localStorage` (`riwi_onboarding_documents_v1`) + `IndexedDB` (`riwi_onboarding_docs_db`) | `/api/v1/learners/me/documents/*`, `/api/v1/admin/documents/*` |

## Frontend Routes & Guard Matrix

| Route | Guard | Allowed Roles | Backend Data Needed |
| --- | --- | --- | --- |
| `/` | Public | Any | None (static landing) |
| `/login` | `RedirectIfAuthenticated` | Unauthenticated | Learner OTP request + verify |
| `/admin/login` | `RedirectIfAuthenticated(adminOnly)` | Unauthenticated or `learner` switching to admin | Admin login |
| `/app/inicio` | `RequireAuth` | `learner`, `admin` | Active phase, completed phases, uploaded documents & rejected document alerts (view dynamically adapts per active phase) |
| `/app/progreso` | `RequireAuth` | `learner`, `admin` | Active stages + learner progress (`completedStageIds`, `stageUpdatedAtMap`) + exam statuses + rejected document warnings |
| `/app/documentos` | `RequireAuth` | `learner`, `admin` | Uploaded documents list + required slot status + rejection reasons + binary upload/preview/download + submit validation |
| `/admin/etapas` | `RequireAdmin` | `admin` only | All stages (active + inactive), stage CRUD, reorder, custom icon library CRUD |
| `/admin/documentos` | `RequireAdmin` | `admin` only | All learner documents grouped by user, inline preview/download, approve/reject with `reviewReason` |

## Standard Response Envelopes

### Success
Return the resource or `{ "ok": true, ...payload }` with `200 OK` / `201 Created` / `204 No Content`.

### Error
```json
{
  "ok": false,
  "code": "INVALID_CREDENTIALS",
  "error": "Credenciales administrativas incorrectas. Verifica tu correo y contraseña.",
  "fields": {
    "email": "Ingresa un correo electrónico válido."
  }
}
```
(`fields` is optional and used for `422 Unprocessable Entity` form validation errors.)

## CORS & Uploads
- Enable CORS for `http://localhost:5173` (dev) and production frontend origins with `credentials: true` if using HttpOnly cookies, or `Authorization: Bearer <jwt>` headers.
- Support `multipart/form-data` up to **10 MB** per document upload and **5 MB** per custom icon upload.
