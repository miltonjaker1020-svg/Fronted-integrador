# Auth & OTP JSON Schemas

## 1. Session `user` Object (Shared across `/auth/me`, `verify-otp`, `admin/login`)

### Learner User
```json
{
  "id": "usr_learner_01",
  "email": "milton.ortega@riwi.io",
  "name": "Milton Ortega",
  "initials": "MO",
  "role": "learner",
  "documentType": "CC",
  "documentNumber": "1000123456",
  "loginAt": "2026-12-27T15:30:00.000Z"
}
```

### Admin User
```json
{
  "id": "usr_admin_01",
  "email": "admin@riwi.io",
  "name": "Staff Administrador Riwi",
  "initials": "AD",
  "role": "admin",
  "loginAt": "2026-12-27T15:30:00.000Z"
}
```

## 2. Learner Step 1 — Request OTP

**`POST /api/v1/auth/learner/request-otp`**

Request:
```json
{
  "documentType": "CC",
  "documentNumber": "1000123456"
}
```

Response (`200 OK`):
```json
{
  "ok": true,
  "documentType": "CC",
  "documentNumber": "1000123456",
  "displayName": "Milton Ortega",
  "maskedEmail": "m****n.ortega@riwi.io",
  "resendAfterSeconds": 60,
  "expiresAt": "2026-12-27T15:35:00.000Z"
}
```

Error codes (`400` / `404` / `429`):
- `INVALID_DOC_TYPE` — Unsupported `documentType` (must be `CC | TI | CE | PAS | PPT`).
- `MISSING_DOCUMENT` — Empty `documentNumber`.
- `NON_NUMERIC_DOCUMENT` — Non-digits for `CC`, `TI`, `CE`.
- `INVALID_CHARACTERS` — Non-alphanumeric for `PAS`, `PPT`.
- `INVALID_LENGTH` — Out of allowed length range (`6-12` numeric, `6-15` alphanumeric).
- `LEARNER_NOT_FOUND` — Document not registered in admissions.
- `OTP_RATE_LIMITED` — Resend requested before 60s cooldown elapsed (include `retryAfterSeconds`).

## 3. Learner Step 2 — Verify OTP

**`POST /api/v1/auth/learner/verify-otp`**

Request:
```json
{
  "documentType": "CC",
  "documentNumber": "1000123456",
  "code": "482910"
}
```

Response (`200 OK`):
```json
{
  "ok": true,
  "accessToken": "<jwt-if-using-bearer>",
  "user": {
    "id": "usr_learner_01",
    "email": "milton.ortega@riwi.io",
    "name": "Milton Ortega",
    "initials": "MO",
    "role": "learner",
    "documentType": "CC",
    "documentNumber": "1000123456",
    "loginAt": "2026-12-27T15:31:00.000Z"
  }
}
```

Error codes (`400` / `401` / `410`):
- `INCOMPLETE_CODE` — Fewer than 6 digits.
- `EXPIRED_CODE` — Code past 5-minute TTL.
- `INVALID_CODE` — Incorrect 6-digit code.

## 4. Admin Login

**`POST /api/v1/auth/admin/login`**

Request:
```json
{
  "email": "admin@riwi.io",
  "password": "AdminRiwi2026!",
  "rememberMe": true
}
```

Response (`200 OK`):
```json
{
  "ok": true,
  "accessToken": "<jwt-if-using-bearer>",
  "user": {
    "id": "usr_admin_01",
    "email": "admin@riwi.io",
    "name": "Staff Administrador Riwi",
    "initials": "AD",
    "role": "admin",
    "loginAt": "2026-12-27T15:31:00.000Z"
  }
}
```

Error codes (`400` / `401` / `403`):
- `MISSING_FIELDS`
- `INVALID_EMAIL`
- `FORBIDDEN_ROLE` (`403`) — Valid user, not an admin.
- `INVALID_CREDENTIALS` (`401`) — Wrong email/password.
