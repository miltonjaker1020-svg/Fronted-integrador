# Stages, Progress & Custom Icons JSON Schemas

## 1. Stage Entity (`StageDTO`)

```json
{
  "id": "stage-exams",
  "order": 1,
  "name": "Exámenes de ingreso",
  "subtitle": "Lógica e Inglés",
  "description": "Evaluamos tu razonamiento lógico y nivel de inglés mediante dos pruebas cronometradas en línea.",
  "icon": "clipboard-list",
  "category": "evaluacion",
  "estimatedMinutes": 180,
  "estimatedResponseTime": "Inmediato al finalizar",
  "updatedAt": "2026-12-27T12:00:00.000Z",
  "nextStep": "Inicia y completa la Prueba de Inglés (90 min) para habilitar automáticamente la fase de Carga de documentos.",
  "isRequired": true,
  "isActive": true,
  "chips": [
    { "icon": "clock", "label": "180 min totales" },
    { "icon": "lock-open", "label": "Desbloqueo progresivo" }
  ],
  "prepTitle": "PREPÁRATE ASÍ",
  "checklist": [
    "Entorno tranquilo y conexión estable",
    "El temporizador corre de forma continua al iniciar",
    "Pruebas individuales, sin herramientas externas ni IA"
  ],
  "tip": "Al terminar Lógica e Inglés se habilita automáticamente la carga de documentos.",
  "ctaLabel": "Ir a Prueba de Inglés",
  "systemKey": "exams"
}
```

### Field Validation Constraints (Matching `StageForm.jsx`)
- `name`: required string, **3–80 chars**
- `subtitle`: required string, **2–100 chars**
- `description`: required string, **10–360 chars** (displayed as "Descripción del filtro" in CJY-24)
- `category`: enum `"evaluacion" | "documentacion" | "legal" | "induccion" | "tecnico" | "entrevista"`
- `estimatedMinutes`: integer **0–2000**
- `estimatedResponseTime`: string, max **60 chars** (default `"24 a 48 horas hábiles"`)
- `nextStep`: string, max **220 chars**
- `prepTitle`: string, max **40 chars** (default `"PREPÁRATE ASÍ"`)
- `ctaLabel`: string, max **45 chars** (default `"Completar etapa"`)
- `tip`: string, max **180 chars**
- `checklist`: array of strings, max **8 items**
- `chips`: array of `{ "icon": "clock" | "lock-open" | "file-text" | "shield-check" | "pen-tool" | "user-check", "label": string }`
- `systemKey`: `"exams" | "docs" | "contract" | null`
- `order`: integer `1..N` (normalized server-side)
- `isRequired`: boolean (default `true`)
- `isActive`: boolean (default `true`)

## 2. Create / Update Stage Payloads

**`POST /api/v1/admin/stages`** / **`PUT /api/v1/admin/stages/:stageId`**
```json
{
  "targetOrder": 2,
  "stage": {
    "name": "Entrevista técnica inicial",
    "subtitle": "Sesión en vivo con mentor",
    "description": "Conversación técnica de 30 minutos para conocer tus bases y motivación.",
    "icon": "custom-icon-mentor-m9x2k",
    "category": "entrevista",
    "estimatedMinutes": 30,
    "estimatedResponseTime": "24 horas hábiles",
    "nextStep": "Agenda tu franja horaria disponible y verifica tu micrófono antes de ingresar.",
    "isRequired": true,
    "isActive": true,
    "prepTitle": "PREPÁRATE ASÍ",
    "checklist": ["Conexión estable", "Cámara y micrófono funcionales"],
    "tip": "Sé auténtico y cuéntanos sobre tus proyectos previos.",
    "ctaLabel": "Agendar entrevista",
    "chips": [
      { "icon": "clock", "label": "30 min estimados" },
      { "icon": "shield-check", "label": "Etapa obligatoria" }
    ]
  }
}
```

## 3. Reorder Stages Payload (Supports both vertical list & horizontal active route preview)

**`PATCH /api/v1/admin/stages/reorder`**
```json
{
  "orderedStageIds": ["stage-docs", "stage-exams", "stage-contract"]
}
```
Response: full normalized array of `StageDTO` ordered `1..N`.

## 4. Learner Progress Payload

**`GET /api/v1/learners/me/progress`**
```json
{
  "completedStageIds": ["stage-exams"],
  "stageUpdatedAtMap": {
    "stage-exams": "2026-12-27T15:10:00.000Z"
  },
  "exams": {
    "logic": {
      "status": "completed",
      "durationMinutes": 90,
      "questionCount": 25,
      "completedAt": "2026-12-26T18:00:00.000Z"
    },
    "english": {
      "status": "available",
      "durationMinutes": 90,
      "questionCount": 30,
      "completedAt": null
    }
  }
}
```

## 5. Custom Icon Library (`CustomIconDTO`)

**`POST /api/v1/admin/icons`** (`multipart/form-data`):
- `file`: required image (`image/svg+xml`, `image/png`, `image/jpeg`, `image/webp`, `image/gif`, `image/x-icon`), max **5 MB** raw (SVG max **300 KB**, sanitized against `<script>`, `<foreignObject>`, `on*` handlers, and `javascript:` URLs).
- `label`: optional string, max **28 chars** (defaults to sanitized filename without extension).

Response (`201 Created`):
```json
{
  "id": "custom-icon-mentor-m9x2k",
  "label": "Mentor",
  "dataUrl": "https://cdn.riwi.io/icons/custom-icon-mentor-m9x2k.png",
  "createdAt": "2026-12-27T15:20:00.000Z"
}
```
*(Note: `dataUrl` may be either an HTTPS asset URL or a `data:image/...` URI; `StageIcon.jsx` renders it directly in `<img src={...} />` once `customIcons` is hydrated from `GET /api/v1/icons`.)*
