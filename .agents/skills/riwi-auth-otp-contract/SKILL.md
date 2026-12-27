---
name: riwi-auth-otp-contract
description: >-
  Exact backend authentication contract for Riwi Onboarding: Learner 2-step identity
  document + 6-digit OTP verification and Admin email/password login, session shapes,
  validation rules, and error codes. Use when implementing auth endpoints, OTP delivery,
  JWT/cookie sessions, or RBAC guards.
---

# Authentication & OTP Contract

The frontend implements two completely separate login flows (`src/views/Login.jsx` for aspirants and `src/views/AdminLogin.jsx` for staff admins) backed by `src/auth/authLogic.js` and `src/auth/AuthContext.jsx`.

## Required Endpoints

| Method | Path | Role | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/learner/request-otp` | Public | Validate document type + number, send 6-digit OTP to registered email, return masked email & cooldown |
| `POST` | `/api/v1/auth/learner/verify-otp` | Public | Verify 6-digit OTP, issue session token/cookie, return `user` object |
| `POST` | `/api/v1/auth/admin/login` | Public | Validate admin email + password, enforce `admin` role, return `user` object + token/cookie |
| `GET` | `/api/v1/auth/me` | Authenticated | Return current session `user` object |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revoke session / clear cookie |

## Critical Rules

1. **Supported document types (`documentType`):**
   - `"CC"`, `"TI"`, `"CE"`: numeric only (`^\d+$`), length **6–12**.
   - `"PAS"`, `"PPT"`: uppercase alphanumeric (`^[A-Z0-9]+$`), length **6–15**.
2. **OTP constraints:**
   - Exactly **6 digits** (`OTP_LENGTH = 6`).
   - Resend cooldown: **60 seconds** (`OTP_RESEND_SECONDS = 60`). Reject premature resends with `429`.
   - Expiration: **5 minutes** (`OTP_EXPIRY_MS = 300000`).
   - Invalidate previous OTP codes when a new code is issued or once verified.
3. **Admin RBAC:**
   - Only accounts with role `"admin"` may sign in at `/api/v1/auth/admin/login`. Non-admin accounts must receive `403` with `code: "FORBIDDEN_ROLE"`.
   - Respect `rememberMe: boolean` for session/refresh TTL.

## Full Schemas & Error Codes

Read [auth-schemas.md](./references/auth-schemas.md) for exact JSON request/response payloads and every error `code` expected by the UI.
