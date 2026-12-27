import { useSyncExternalStore } from "react";

export const DOCUMENTS_STORAGE_KEY = "riwi_onboarding_documents_v1";
export const DOCUMENTS_DB_NAME = "riwi_onboarding_docs_db";
export const DOCUMENTS_STORE_NAME = "files";
export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const REQUIRED_DOCUMENT_SLOTS = [
  {
    id: "identity",
    title: "Documento de identidad",
    shortTitle: "Documento de identidad",
    description: "Cédula, TI, CE, Pasaporte o PPT por ambas caras en un archivo legible.",
    accept: ".pdf,.png,.jpg,.jpeg,.webp",
    acceptedLabel: "PDF, PNG, JPG o WEBP (máx. 10 MB)",
    required: true,
  },
  {
    id: "diploma",
    title: "Certificado de estudios / Bachiller",
    shortTitle: "Certificado de estudios",
    description: "Diploma de bachiller, acta de grado o constancia académica vigente.",
    accept: ".pdf,.png,.jpg,.jpeg,.webp",
    acceptedLabel: "PDF, PNG, JPG o WEBP (máx. 10 MB)",
    required: true,
  },
  {
    id: "resume",
    title: "Hoja de vida actualizada",
    shortTitle: "Hoja de vida",
    description: "Currículum actualizado con datos de contacto, formación y proyectos.",
    accept: ".pdf,.doc,.docx",
    acceptedLabel: "PDF, DOC o DOCX (máx. 10 MB)",
    required: true,
  },
];

export const EXTRA_DOCUMENT_SLOT = {
  id: "extra",
  title: "Documento adicional",
  shortTitle: "Adicional",
  description: "Certificados complementarios, cursos o soportes opcionales.",
  accept: ".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx",
  acceptedLabel: "PDF, imagen o Word (máx. 10 MB)",
  required: false,
};

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "doc",
  "docx",
]);

let cachedDocs = null;
const listeners = new Set();
const memoryBlobs = new Map();

function readMetaFromStorage() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DOCUMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMetaToStorage(docs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // Ignore storage errors
  }
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === DOCUMENTS_STORAGE_KEY) {
      cachedDocs = readMetaFromStorage();
      emitChange();
    }
  });
}

export function getDocumentsSnapshot() {
  if (cachedDocs === null) {
    cachedDocs = readMetaFromStorage();
  }
  return cachedDocs;
}

export function subscribeDocuments(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAllUploadedDocuments() {
  return useSyncExternalStore(
    subscribeDocuments,
    getDocumentsSnapshot,
    () => []
  );
}

export function useUploadedDocuments(ownerEmail = null) {
  const allDocs = useAllUploadedDocuments();
  if (!ownerEmail) return allDocs;
  const normalized = ownerEmail.toLowerCase();
  return allDocs.filter(
    (doc) => !doc.ownerEmail || doc.ownerEmail.toLowerCase() === normalized
  );
}

function openDocumentsDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB no disponible"));
      return;
    }
    const request = window.indexedDB.open(DOCUMENTS_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DOCUMENTS_STORE_NAME)) {
        db.createObjectStore(DOCUMENTS_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Error abriendo IndexedDB"));
  });
}

async function saveBlobToDb(docId, blob) {
  memoryBlobs.set(docId, blob);
  try {
    const db = await openDocumentsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DOCUMENTS_STORE_NAME, "readwrite");
      tx.objectStore(DOCUMENTS_STORE_NAME).put(blob, docId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback remains in memoryBlobs for current session
  }
}

async function readBlobFromDb(docId) {
  if (memoryBlobs.has(docId)) {
    return memoryBlobs.get(docId);
  }
  try {
    const db = await openDocumentsDb();
    const blob = await new Promise((resolve, reject) => {
      const tx = db.transaction(DOCUMENTS_STORE_NAME, "readonly");
      const req = tx.objectStore(DOCUMENTS_STORE_NAME).get(docId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (blob) {
      memoryBlobs.set(docId, blob);
    }
    return blob;
  } catch {
    return null;
  }
}

async function deleteBlobFromDb(docId) {
  memoryBlobs.delete(docId);
  try {
    const db = await openDocumentsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DOCUMENTS_STORE_NAME, "readwrite");
      tx.objectStore(DOCUMENTS_STORE_NAME).delete(docId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore delete errors
  }
}

export function getFileExtension(fileName = "") {
  const match = String(fileName).toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : "";
}

export function formatFileSize(bytes) {
  const size = Number(bytes) || 0;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function getSlotInfo(slotId) {
  return (
    REQUIRED_DOCUMENT_SLOTS.find((slot) => slot.id === slotId) || EXTRA_DOCUMENT_SLOT
  );
}

export function isPreviewableDocument(doc) {
  if (!doc) return false;
  const mime = String(doc.mimeType || "").toLowerCase();
  const ext = getFileExtension(doc.fileName);
  return (
    mime === "application/pdf" ||
    ext === "pdf" ||
    mime.startsWith("image/") ||
    ["png", "jpg", "jpeg", "webp"].includes(ext)
  );
}

export function validateDocumentFile(file, slotId = "extra") {
  if (!file) {
    return { ok: false, error: "Selecciona un archivo para subir." };
  }

  if (file.size <= 0) {
    return { ok: false, error: "El archivo seleccionado está vacío." };
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return {
      ok: false,
      error: "El archivo supera el límite máximo permitido de 10 MB.",
    };
  }

  const ext = getFileExtension(file.name);
  const slot = getSlotInfo(slotId);
  const slotExts = new Set(
    slot.accept
      .split(",")
      .map((s) => s.trim().replace(/^\./, "").toLowerCase())
      .filter(Boolean)
  );

  if (!ALLOWED_EXTENSIONS.has(ext) || (slotExts.size > 0 && !slotExts.has(ext))) {
    return {
      ok: false,
      error: `Formato no admitido para "${slot.shortTitle}". Formatos permitidos: ${slot.acceptedLabel}.`,
    };
  }

  return { ok: true };
}

function createDocumentId(slotId) {
  return `doc-${slotId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function uploadDocumentFile({
  file,
  slotId = "extra",
  customTitle = "",
  notes = "",
  ownerEmail = "",
  ownerName = "",
  ownerDocument = "",
}) {
  const check = validateDocumentFile(file, slotId);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const slot = getSlotInfo(slotId);
  const isRequiredSlot = REQUIRED_DOCUMENT_SLOTS.some((s) => s.id === slotId);
  const normalizedOwner = String(ownerEmail || "").trim().toLowerCase();
  const currentDocs = getDocumentsSnapshot();

  // If replacing a required slot for this user, delete the previous blob & record
  let filteredDocs = currentDocs;
  if (isRequiredSlot) {
    const existing = currentDocs.filter(
      (doc) =>
        doc.slotId === slotId &&
        (!normalizedOwner || !doc.ownerEmail || doc.ownerEmail.toLowerCase() === normalizedOwner)
    );
    await Promise.all(existing.map((doc) => deleteBlobFromDb(doc.id)));
    const existingIds = new Set(existing.map((d) => d.id));
    filteredDocs = currentDocs.filter((doc) => !existingIds.has(doc.id));
  }

  const docId = createDocumentId(slotId);
  await saveBlobToDb(docId, file);

  const newDoc = {
    id: docId,
    slotId,
    isRequired: isRequiredSlot,
    title: isRequiredSlot
      ? slot.title
      : customTitle.trim() || file.name.replace(/\.[^/.]+$/, "") || "Documento adicional",
    fileName: file.name,
    mimeType: file.type || (getFileExtension(file.name) === "pdf" ? "application/pdf" : "application/octet-stream"),
    extension: getFileExtension(file.name),
    sizeBytes: file.size,
    uploadedAt: new Date().toISOString(),
    submittedAt: null,
    reviewedAt: null,
    reviewedBy: null,
    reviewReason: "",
    status: "uploaded", // uploaded | in_review | approved | rejected
    notes: notes.trim(),
    ownerEmail: normalizedOwner,
    ownerName: String(ownerName || "").trim(),
    ownerDocument: String(ownerDocument || "").trim(),
  };

  const nextDocs = [newDoc, ...filteredDocs];
  writeMetaToStorage(nextDocs);
  cachedDocs = nextDocs;
  emitChange();
  return newDoc;
}

export async function removeDocument(docId) {
  await deleteBlobFromDb(docId);
  const nextDocs = getDocumentsSnapshot().filter((doc) => doc.id !== docId);
  writeMetaToStorage(nextDocs);
  cachedDocs = nextDocs;
  emitChange();
}

export function markUserDocumentsInReview(ownerEmail = "") {
  const normalizedOwner = String(ownerEmail || "").trim().toLowerCase();
  const now = new Date().toISOString();
  const nextDocs = getDocumentsSnapshot().map((doc) => {
    const matchesOwner =
      !normalizedOwner || !doc.ownerEmail || doc.ownerEmail.toLowerCase() === normalizedOwner;
    if (!matchesOwner) return doc;
    if (doc.status === "approved" || doc.status === "rejected") return doc;
    return {
      ...doc,
      status: "in_review",
      submittedAt: now,
    };
  });
  writeMetaToStorage(nextDocs);
  cachedDocs = nextDocs;
  emitChange();
  return now;
}

export function reviewDocument({
  docId,
  status,
  reviewReason = "",
  reviewedBy = "admin@riwi.io",
}) {
  if (status !== "approved" && status !== "rejected") {
    throw new Error("Estado de revisión inválido.");
  }
  const now = new Date().toISOString();
  let updatedDoc = null;
  const nextDocs = getDocumentsSnapshot().map((doc) => {
    if (doc.id !== docId) return doc;
    updatedDoc = {
      ...doc,
      status,
      reviewReason: status === "rejected" ? String(reviewReason || "").trim() : "",
      reviewedAt: now,
      reviewedBy: String(reviewedBy || "admin@riwi.io").trim(),
    };
    return updatedDoc;
  });
  if (!updatedDoc) return null;
  writeMetaToStorage(nextDocs);
  cachedDocs = nextDocs;
  emitChange();
  return updatedDoc;
}

export function groupDocumentsByUser(docs = []) {
  const groupsMap = new Map();

  for (const doc of docs) {
    const key = (doc.ownerEmail || "aspirante@riwi.io").toLowerCase();
    if (!groupsMap.has(key)) {
      const localPart = key.split("@")[0] || "Aspirante";
      const fallbackName = localPart
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

      groupsMap.set(key, {
        ownerEmail: key,
        ownerName: doc.ownerName || fallbackName,
        ownerDocument: doc.ownerDocument || "",
        documents: [],
        counts: {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          requiredUploaded: 0,
        },
        latestActivityAt: doc.uploadedAt || null,
      });
    }

    const group = groupsMap.get(key);
    if (!group.ownerName && doc.ownerName) group.ownerName = doc.ownerName;
    if (!group.ownerDocument && doc.ownerDocument) group.ownerDocument = doc.ownerDocument;
    group.documents.push(doc);
    group.counts.total += 1;
    if (doc.status === "approved") group.counts.approved += 1;
    else if (doc.status === "rejected") group.counts.rejected += 1;
    else group.counts.pending += 1;

    const activityTs = doc.reviewedAt || doc.submittedAt || doc.uploadedAt;
    if (
      activityTs &&
      (!group.latestActivityAt || new Date(activityTs) > new Date(group.latestActivityAt))
    ) {
      group.latestActivityAt = activityTs;
    }
  }

  for (const group of groupsMap.values()) {
    const requiredSlots = new Set(
      group.documents.filter((d) => d.isRequired).map((d) => d.slotId)
    );
    group.counts.requiredUploaded = REQUIRED_DOCUMENT_SLOTS.filter((s) =>
      requiredSlots.has(s.id)
    ).length;
  }

  return Array.from(groupsMap.values()).sort((a, b) => {
    const ta = a.latestActivityAt ? new Date(a.latestActivityAt).getTime() : 0;
    const tb = b.latestActivityAt ? new Date(b.latestActivityAt).getTime() : 0;
    return tb - ta;
  });
}

export async function getDocumentObjectUrl(docId) {
  const blob = await readBlobFromDb(docId);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export async function downloadDocument(doc) {
  const url = await getDocumentObjectUrl(doc.id);
  if (!url) {
    throw new Error("No se encontró el archivo almacenado para descargar.");
  }
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = doc.fileName || `${doc.title || "documento"}.${doc.extension || "pdf"}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function getRequiredCompletionStats(docs = []) {
  const requiredDocs = docs.filter((doc) => doc.isRequired);
  const uploadedSlotIds = new Set(
    requiredDocs
      .filter((doc) => doc.status !== "rejected")
      .map((doc) => doc.slotId)
  );
  const rejectedDocs = docs.filter((doc) => doc.status === "rejected");
  const total = REQUIRED_DOCUMENT_SLOTS.length;
  const completed = REQUIRED_DOCUMENT_SLOTS.filter((slot) =>
    uploadedSlotIds.has(slot.id)
  ).length;
  return {
    completed,
    total,
    allUploaded: completed === total,
    hasRejected: rejectedDocs.length > 0,
    rejectedDocs,
    missingSlots: REQUIRED_DOCUMENT_SLOTS.filter((slot) => !uploadedSlotIds.has(slot.id)),
  };
}
