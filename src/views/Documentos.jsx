import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileUp,
  FileText,
  Image as ImageIcon,
  FileCheck2,
  Upload,
  Eye,
  Download,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Clock,
  Lock,
  AlertCircle,
  AlertTriangle,
  Search,
  Plus,
  X,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  FolderOpen,
  Sparkles,
} from "lucide-react";
import {
  REQUIRED_DOCUMENT_SLOTS,
  EXTRA_DOCUMENT_SLOT,
  useUploadedDocuments,
  uploadDocumentFile,
  removeDocument,
  downloadDocument,
  getDocumentObjectUrl,
  formatFileSize,
  isPreviewableDocument,
  getRequiredCompletionStats,
  getSlotInfo,
} from "../data/documentsStore.js";
import { formatUpdateDate } from "../data/onboardingData.js";

function StatusBadge({ status, darkMode = true }) {
  if (status === "approved") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
          darkMode
            ? "border-emerald-400/45 bg-emerald-500/20 text-emerald-200"
            : "border-emerald-300 bg-emerald-100 text-emerald-800"
        }`}
      >
        <CheckCircle2 className="w-3 h-3" />
        Aprobado
      </span>
    );
  }
  if (status === "in_review") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
          darkMode
            ? "border-sky-400/45 bg-sky-500/20 text-sky-200"
            : "border-sky-300 bg-sky-100 text-sky-800"
        }`}
      >
        <Clock className="w-3 h-3" />
        En revisión del staff
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
          darkMode
            ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
            : "border-rose-300 bg-rose-100 text-rose-800"
        }`}
      >
        <AlertCircle className="w-3 h-3" />
        Requiere corrección
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
        darkMode
          ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
          : "border-emerald-300 bg-emerald-100 text-emerald-800"
      }`}
    >
      <FileCheck2 className="w-3 h-3" />
      Cargado
    </span>
  );
}

function DocTypeIcon({ doc }) {
  const mime = String(doc?.mimeType || "").toLowerCase();
  const ext = String(doc?.extension || "").toLowerCase();
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return <ImageIcon className="w-5 h-5" />;
  }
  return <FileText className="w-5 h-5" />;
}

function RequiredSlotCard({
  slot,
  uploadedDoc,
  darkMode,
  isUploading,
  onUploadFile,
  onPreview,
  onDownload,
  onDelete,
}) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFileChange(file) {
    if (!file) return;
    onUploadFile(slot.id, file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const isRejected = uploadedDoc?.status === "rejected";

  const cardClass = isRejected
    ? darkMode
      ? "border-rose-400/60 bg-gradient-to-br from-rose-950/45 via-[#250E3A]/92 to-[#160A36]/95 shadow-[0_0_26px_rgba(244,63,94,0.22)]"
      : "border-rose-400 bg-rose-50/90 shadow-md"
    : uploadedDoc
      ? darkMode
        ? "border-emerald-400/40 bg-gradient-to-br from-[#1C124E]/90 to-[#140B38]/95 shadow-[0_0_24px_rgba(16,185,129,0.12)]"
        : "border-emerald-400 bg-white/95 shadow-md"
      : dragging
        ? "border-violet-300 bg-[#7C4DFF]/25 shadow-[0_0_24px_rgba(124,77,255,0.35)]"
        : darkMode
          ? "border-violet-400/28 bg-[#190D46]/80 hover:border-violet-300/50"
          : "border-violet-300 bg-white/85 hover:border-violet-500";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer?.files?.[0];
        if (file) handleFileChange(file);
      }}
      className={`riwi-hover-card rounded-[20px] border p-5 flex flex-col justify-between transition-all backdrop-blur-md ${cardClass}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={slot.accept}
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files?.[0])}
      />

      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isRejected
                ? "bg-rose-500/25 border-rose-400/60 text-rose-200"
                : uploadedDoc
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                  : "bg-[#7C4DFF]/20 border-violet-400/35 text-[#B49BFF]"
            }`}
          >
            {isRejected ? (
              <AlertTriangle className="w-5 h-5" />
            ) : uploadedDoc ? (
              <FileCheck2 className="w-5 h-5" />
            ) : (
              <FileUp className="w-5 h-5" />
            )}
          </div>

          {uploadedDoc ? (
            <StatusBadge status={uploadedDoc.status} darkMode={darkMode} />
          ) : (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                darkMode
                  ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                  : "border-amber-300 bg-amber-100 text-amber-900"
              }`}
            >
              Pendiente
            </span>
          )}
        </div>

        <h3 className="mt-3.5 text-[15.5px] font-bold leading-snug">{slot.title}</h3>
        <p
          className={`mt-1 text-[12px] leading-relaxed ${
            darkMode ? "text-violet-200/80" : "text-[#493280]/85"
          }`}
        >
          {slot.description}
        </p>

        {/* Uploaded file details OR Dropzone prompt */}
        {uploadedDoc ? (
          <div
            className={`mt-4 rounded-xl border p-3 ${
              darkMode
                ? "border-violet-400/25 bg-[#120833]/80"
                : "border-violet-200 bg-violet-50/80"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#7C4DFF]/25 border border-violet-400/35 flex items-center justify-center text-violet-200 shrink-0">
                <DocTypeIcon doc={uploadedDoc} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold truncate" title={uploadedDoc.fileName}>
                  {uploadedDoc.fileName}
                </div>
                <div className="text-[11px] opacity-75">
                  {formatFileSize(uploadedDoc.sizeBytes)} •{" "}
                  {(uploadedDoc.extension || "ARCHIVO").toUpperCase()}
                </div>
              </div>
            </div>
            <div className="mt-2 text-[10.5px] opacity-70">
              Subido: {formatUpdateDate(uploadedDoc.uploadedAt)}
            </div>
            {isRejected && (
              <div
                className={`mt-2.5 rounded-lg border px-2.5 py-2 text-[11px] leading-snug ${
                  darkMode
                    ? "border-rose-400/45 bg-rose-500/18 text-rose-100"
                    : "border-rose-300 bg-rose-100/80 text-rose-950"
                }`}
              >
                <div
                  className={`font-bold flex items-center gap-1 ${
                    darkMode ? "text-rose-200" : "text-rose-800"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Rechazado por el staff — sube el archivo de nuevo</span>
                </div>
                {uploadedDoc.reviewReason && (
                  <p className={`mt-1 ${darkMode ? "text-rose-100/90" : "text-rose-900"}`}>
                    Motivo: {uploadedDoc.reviewReason}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className={`mt-4 w-full rounded-xl border border-dashed px-3.5 py-5 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/35 bg-[#130836]/65 hover:border-violet-300/75 hover:bg-[#1C0F4D]/80 text-violet-100"
                : "border-violet-300 bg-violet-50/70 hover:border-violet-500 text-violet-900"
            }`}
          >
            <Upload className="w-5 h-5 text-[#A78BFA]" />
            <span className="text-[12.5px] font-semibold">
              {isUploading ? "Guardando archivo..." : "Haz clic o arrastra tu archivo aquí"}
            </span>
            <span className="text-[10.5px] opacity-70">{slot.acceptedLabel}</span>
          </button>
        )}
      </div>

      {/* Footer Actions when uploaded */}
      {uploadedDoc && (
        <div className="mt-4 pt-3 border-t border-violet-400/18 flex flex-wrap items-center gap-1.5">
          {isPreviewableDocument(uploadedDoc) && (
            <button
              type="button"
              onClick={() => onPreview(uploadedDoc)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                darkMode
                  ? "border-violet-400/30 bg-[#251560]/85 text-violet-100 hover:bg-violet-600/45"
                  : "border-violet-300 bg-violet-100 text-violet-900 hover:bg-violet-200"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ver</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onDownload(uploadedDoc)}
            title="Descargar archivo"
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/25 bg-white/[0.04] text-violet-100 hover:bg-violet-500/25"
                : "border-violet-200 bg-white text-violet-800 hover:bg-violet-100"
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Descargar</span>
          </button>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            title={isRejected ? "Subir archivo corregido" : "Reemplazar archivo"}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
              isRejected
                ? "flex-1 border-rose-300/60 bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_14px_rgba(244,63,94,0.45)]"
                : darkMode
                  ? "border-violet-400/25 bg-white/[0.04] text-violet-100 hover:bg-violet-500/25"
                  : "border-violet-200 bg-white text-violet-800 hover:bg-violet-100"
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isRejected ? "Subir de nuevo" : "Cambiar"}</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(uploadedDoc)}
            aria-label={`Eliminar ${uploadedDoc.fileName}`}
            title="Eliminar archivo"
            className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
              darkMode
                ? "border-rose-400/25 bg-rose-500/[0.08] text-rose-300 hover:bg-rose-500/25"
                : "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function Documentos({
  user,
  darkMode = true,
  englishDone = false,
  docsSubmitted = false,
  onSubmitDocuments,
  onGoProgress,
  onNotify,
}) {
  const ownerEmail = user?.email || "";
  const documents = useUploadedDocuments(ownerEmail);

  const [uploadingSlotId, setUploadingSlotId] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [extraTitle, setExtraTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all"); // all | required | extra
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const extraFileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const docsByRequiredSlot = useMemo(() => {
    const map = {};
    for (const slot of REQUIRED_DOCUMENT_SLOTS) {
      map[slot.id] = documents.find((doc) => doc.slotId === slot.id) || null;
    }
    return map;
  }, [documents]);

  const requiredStats = useMemo(
    () => getRequiredCompletionStats(documents),
    [documents]
  );

  const totalBytes = useMemo(
    () => documents.reduce((sum, doc) => sum + (Number(doc.sizeBytes) || 0), 0),
    [documents]
  );

  const latestUploadDate = documents[0]?.uploadedAt || null;

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (categoryFilter === "required" && !doc.isRequired) return false;
      if (categoryFilter === "extra" && doc.isRequired) return false;
      if (!q) return true;
      return (
        (doc.title || "").toLowerCase().includes(q) ||
        (doc.fileName || "").toLowerCase().includes(q) ||
        (doc.extension || "").toLowerCase().includes(q)
      );
    });
  }, [documents, searchQuery, categoryFilter]);

  async function handleUploadToSlot(slotId, file, customTitle = "") {
    if (!file) return;
    setUploadError("");
    setUploadingSlotId(slotId);
    try {
      const saved = await uploadDocumentFile({
        file,
        slotId,
        customTitle,
        ownerEmail,
        ownerName: user?.name || "",
        ownerDocument:
          user?.documentType && user?.documentNumber
            ? `${user.documentType} ${user.documentNumber}`
            : "",
      });
      if (slotId === "extra") {
        setExtraTitle("");
      }
      onNotify?.(`Archivo "${saved.fileName}" cargado correctamente.`);
    } catch (err) {
      setUploadError(err?.message || "No se pudo subir el archivo.");
    } finally {
      setUploadingSlotId(null);
      if (extraFileInputRef.current) {
        extraFileInputRef.current.value = "";
      }
    }
  }

  async function handlePreview(doc) {
    if (!isPreviewableDocument(doc)) {
      handleDownload(doc);
      return;
    }
    setPreviewDoc(doc);
    setPreviewLoading(true);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    try {
      const url = await getDocumentObjectUrl(doc.id);
      if (!url) {
        setPreviewDoc(null);
        setUploadError("El archivo binario ya no está disponible en el navegador. Vuelve a subirlo.");
      } else {
        setPreviewUrl(url);
      }
    } finally {
      setPreviewLoading(false);
    }
  }

  function handleClosePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setPreviewDoc(null);
  }

  async function handleDownload(doc) {
    try {
      await downloadDocument(doc);
    } catch (err) {
      setUploadError(err?.message || "No se pudo descargar el documento.");
    }
  }

  async function handleDelete(doc) {
    await removeDocument(doc.id);
    if (previewDoc?.id === doc.id) {
      handleClosePreview();
    }
    onNotify?.(`Documento "${doc.fileName}" eliminado.`);
  }

  const progressPercent = Math.round(
    (requiredStats.completed / Math.max(1, requiredStats.total)) * 100
  );

  return (
    <div className="pt-1 pb-6 w-full flex-1 flex flex-col">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
              darkMode
                ? "border-violet-400/35 bg-[#7C4DFF]/20 text-violet-200"
                : "border-violet-300 bg-violet-100 text-violet-800"
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Fase 2 • Documentación
          </span>
          <h1 className="mt-2.5 text-3xl sm:text-[40px] font-bold tracking-tight leading-tight">
            Mis <span className="text-[#8B5CF6]">documentos</span>
          </h1>
          <p
            className={`mt-1.5 text-sm sm:text-[15.5px] ${
              darkMode ? "text-violet-100/85" : "text-[#35206b]/85"
            }`}
          >
            Sube tu documentación obligatoria de ingreso, consulta tus archivos guardados y
            envíalos a validación del staff Riwi.
          </p>
          <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.75)]" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onGoProgress}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/35 bg-[#24145D]/90 text-violet-100 hover:bg-violet-600/35"
                : "border-violet-300 bg-violet-100 text-violet-900 hover:bg-violet-200"
            }`}
          >
            <span>Volver a Mi progreso</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Obligatorios",
            value: `${requiredStats.completed} / ${requiredStats.total}`,
            sub: requiredStats.allUploaded ? "Requisitos completos" : "Faltan archivos",
            icon: ShieldCheck,
          },
          {
            label: "Archivos subidos",
            value: documents.length,
            sub: `${documents.filter((d) => !d.isRequired).length} adicional(es)`,
            icon: FileCheck2,
          },
          {
            label: "Estado de envío",
            value: requiredStats.hasRejected
              ? "Requiere corrección"
              : docsSubmitted
                ? "En revisión"
                : requiredStats.allUploaded
                  ? "Listo para enviar"
                  : "Pendiente",
            sub: requiredStats.hasRejected
              ? `${requiredStats.rejectedDocs.length} documento(s) rechazado(s)`
              : docsSubmitted
                ? "Validación del staff"
                : englishDone
                  ? "Fase habilitada"
                  : "Pre-carga disponible",
            icon: Sparkles,
          },
          {
            label: "Espacio usado",
            value: formatFileSize(totalBytes),
            sub: latestUploadDate
              ? `Último: ${formatUpdateDate(latestUploadDate)}`
              : "Sin archivos aún",
            icon: Clock,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`riwi-hover-card rounded-2xl border px-4 py-3.5 backdrop-blur-md ${
                darkMode
                  ? "border-violet-400/25 bg-[#180C42]/80 text-white"
                  : "border-violet-200/90 bg-white/88 text-[#1c103d] shadow-[0_8px_24px_rgba(67,32,158,0.06)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-[#9B7CFF]" />
              </div>
              <div className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight truncate">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-[11px] opacity-70 truncate">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Rejected Documents Warning Banner */}
      {requiredStats.hasRejected && (
        <div
          role="alert"
          className={`mt-4 rounded-2xl border px-4 sm:px-5 py-4 ${
            darkMode
              ? "border-rose-400/55 bg-gradient-to-r from-rose-950/75 via-[#2D0E3F]/90 to-[#1A0B3B]/90 text-rose-50 shadow-[0_0_26px_rgba(244,63,94,0.22)]"
              : "border-rose-300 bg-gradient-to-r from-rose-50 via-[#FFF5F7] to-white text-rose-950 shadow-[0_12px_28px_rgba(225,29,72,0.1)]"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                darkMode
                  ? "bg-rose-500/25 border-rose-400/60 text-rose-200"
                  : "bg-rose-100 border-rose-300 text-rose-700"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className={`text-[14.5px] font-bold ${darkMode ? "text-white" : "text-rose-950"}`}>
                Acción requerida: {requiredStats.rejectedDocs.length === 1 ? "un documento fue rechazado" : `${requiredStats.rejectedDocs.length} documentos fueron rechazados`} por el staff
              </h3>
              <p
                className={`mt-0.5 text-xs leading-relaxed ${
                  darkMode ? "text-rose-100/90" : "text-rose-800"
                }`}
              >
                Revisa las observaciones, reemplaza el archivo correspondiente con el botón{" "}
                <strong>Subir de nuevo</strong> y vuelve a enviarlo a validación.
              </p>
              <ul className="mt-2.5 space-y-1.5 text-xs">
                {requiredStats.rejectedDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className={`rounded-lg border px-3 py-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                      darkMode
                        ? "border-rose-400/35 bg-rose-500/15"
                        : "border-rose-200 bg-white/90"
                    }`}
                  >
                    <strong className={darkMode ? "text-white" : "text-rose-950"}>{doc.title}</strong>
                    <span className={darkMode ? "text-rose-200/80" : "text-rose-700"}>({doc.fileName}):</span>
                    <span className={darkMode ? "text-rose-100" : "text-rose-900"}>
                      {doc.reviewReason || "Vuelve a subir un archivo válido y legible."}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Upload Error Alert */}
      {uploadError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-400/45 bg-rose-500/18 px-4 py-3 text-xs text-rose-100 flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
            <span>{uploadError}</span>
          </span>
          <button
            type="button"
            onClick={() => setUploadError("")}
            aria-label="Cerrar alerta"
            className="text-rose-200 hover:text-white bg-transparent border-0 cursor-pointer p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section 1: Required Documents Upload Cards */}
      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-[18px] font-bold tracking-tight">
              Documentos obligatorios de ingreso
            </h2>
            <p className="text-xs opacity-75">
              Carga los 3 documentos requeridos para completar la Fase 2 y habilitar la firma de
              contrato.
            </p>
          </div>
          <span className="text-xs font-bold text-[#A78BFA]">{progressPercent}% completado</span>
        </div>

        {/* Progress Bar */}
        <div className="mb-4 h-2 w-full rounded-full bg-violet-400/20 overflow-hidden">
          <div
            className="h-full rounded-full riwi-progress-beam transition-all duration-500"
            style={{ width: `${Math.max(4, progressPercent)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REQUIRED_DOCUMENT_SLOTS.map((slot) => (
            <RequiredSlotCard
              key={slot.id}
              slot={slot}
              uploadedDoc={docsByRequiredSlot[slot.id]}
              darkMode={darkMode}
              isUploading={uploadingSlotId === slot.id}
              onUploadFile={(slotId, file) => handleUploadToSlot(slotId, file)}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onDelete={handleDelete}
            />
          ))}
        </div>

        {/* Submission Banner */}
        <div
          className={`mt-4 rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md ${
            requiredStats.hasRejected
              ? darkMode
                ? "border-rose-400/55 bg-gradient-to-r from-rose-950/60 via-[#280D3E]/90 to-[#180B3B]/90"
                : "border-rose-300 bg-gradient-to-r from-rose-50 via-[#FFF5F7] to-white"
              : docsSubmitted
                ? darkMode
                  ? "border-emerald-400/45 bg-gradient-to-r from-emerald-500/18 via-[#1B124D]/90 to-[#160B3B]/90"
                  : "border-emerald-300 bg-gradient-to-r from-emerald-50 via-[#F2FDF7] to-white"
                : requiredStats.allUploaded
                  ? darkMode
                    ? "border-[#A78BFA]/65 bg-gradient-to-r from-[#6B3BF0]/30 via-[#2C1674]/85 to-[#180C44]/90 shadow-[0_0_28px_rgba(124,77,255,0.28)]"
                    : "border-violet-300 bg-gradient-to-r from-[#EFE9FF] via-[#F7F4FF] to-white shadow-[0_10px_28px_rgba(109,40,217,0.1)]"
                  : darkMode
                    ? "border-violet-400/25 bg-[#180C42]/80"
                    : "border-violet-200/90 bg-white/88 shadow-sm"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                requiredStats.hasRejected
                  ? "bg-rose-500/25 border-rose-400/60 text-rose-200"
                  : docsSubmitted
                    ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-200"
                    : requiredStats.allUploaded && englishDone
                      ? "bg-[#7C4DFF]/35 border-violet-300/60 text-white"
                      : "bg-[#261662] border-violet-400/30 text-violet-300"
              }`}
            >
              {requiredStats.hasRejected ? (
                <AlertTriangle className="w-5 h-5" />
              ) : docsSubmitted ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : !englishDone ? (
                <Lock className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold">
                {requiredStats.hasRejected
                  ? "Corrige tus documentos rechazados para volver a enviar"
                  : docsSubmitted
                    ? "Documentación enviada a validación del staff ✓"
                    : requiredStats.allUploaded
                      ? englishDone
                        ? "¡Tus 3 documentos obligatorios están listos!"
                        : "Documentos listos • Falta completar Exámenes de ingreso"
                      : `Te ${requiredStats.missingSlots.length === 1 ? "falta" : "faltan"} ${requiredStats.missingSlots.length} documento${requiredStats.missingSlots.length === 1 ? "" : "s"} obligatorio${requiredStats.missingSlots.length === 1 ? "" : "s"}`}
              </h3>
              <p className="mt-0.5 text-xs opacity-85 leading-relaxed">
                {requiredStats.hasRejected
                  ? "Reemplaza los archivos marcados con advertencia roja arriba. Una vez corregidos podrás enviarlos nuevamente a validación."
                  : docsSubmitted
                    ? "Nuestro equipo validará tus archivos en un plazo estimado de 24 a 48 horas hábiles. Ya puedes avanzar a la siguiente fase en Mi progreso."
                    : requiredStats.allUploaded
                      ? englishDone
                        ? "Haz clic en el botón para enviar tu documentación oficial y desbloquear automáticamente la Fase 3: Firma de contrato."
                        : "Tus archivos ya quedaron guardados. Completa primero la Prueba de Inglés en Mi progreso para habilitar el envío oficial."
                      : `Pendientes: ${requiredStats.missingSlots.map((s) => s.shortTitle).join(", ")}.`}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {docsSubmitted && !requiredStats.hasRejected ? (
              <button
                type="button"
                onClick={onGoProgress}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all"
              >
                <span>Ir a Firma de contrato</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : !englishDone ? (
              <button
                type="button"
                onClick={onGoProgress}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-violet-300/40 bg-[#2A196B] hover:bg-[#382388] px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-white cursor-pointer transition-colors"
              >
                <span>Ir a completar exámenes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!requiredStats.allUploaded || requiredStats.hasRejected}
                onClick={() => onSubmitDocuments?.()}
                className={`w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-semibold transition-all ${
                  requiredStats.allUploaded && !requiredStats.hasRejected
                    ? "text-white riwi-glow-btn cursor-pointer active:scale-[0.98]"
                    : "border border-violet-400/25 bg-[#231457]/60 text-violet-300/50 cursor-not-allowed"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Enviar documentos a validación</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Apartado "Mis documentos subidos" + Extra Document Uploader */}
      <section className="mt-8">
        <div
          className={`rounded-[22px] border p-5 sm:p-6 backdrop-blur-xl ${
            darkMode
              ? "riwi-glass-card text-white"
              : "bg-white/85 border-violet-300 text-[#1c103d] shadow-xl"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-violet-400/20">
            <div>
              <h2 className="text-[19px] font-bold tracking-tight">
                Mis documentos subidos ({documents.length})
              </h2>
              <p className="mt-0.5 text-xs opacity-75">
                Historial de todos los archivos que has cargado en la plataforma. Puedes verlos,
                descargarlos o agregar soportes adicionales.
              </p>
            </div>

            {/* Extra Document Uploader */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                ref={extraFileInputRef}
                type="file"
                accept={EXTRA_DOCUMENT_SLOT.accept}
                className="hidden"
                onChange={(e) =>
                  handleUploadToSlot("extra", e.target.files?.[0], extraTitle)
                }
              />
              <input
                type="text"
                maxLength={60}
                value={extraTitle}
                onChange={(e) => setExtraTitle(e.target.value)}
                placeholder="Título opcional (ej. Certificado inglés)"
                aria-label="Título del documento adicional"
                className={`rounded-xl border px-3 py-2 text-xs focus:outline-none sm:w-56 ${
                  darkMode
                    ? "border-violet-400/30 bg-[#120833]/85 text-white placeholder-violet-300/45 focus:border-violet-300"
                    : "border-violet-300 bg-white text-[#1c103d] placeholder-violet-400 focus:border-violet-600"
                }`}
              />
              <button
                type="button"
                disabled={uploadingSlotId === "extra"}
                onClick={() => extraFileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-300/45 bg-[#7C4DFF]/30 hover:bg-[#7C4DFF]/50 px-4 py-2 text-xs font-semibold text-white cursor-pointer transition-colors shrink-0 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {uploadingSlotId === "extra" ? "Subiendo..." : "Subir documento adicional"}
                </span>
              </button>
            </div>
          </div>

          {/* Search & Category Filter Toolbar */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-violet-300/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre de archivo, título o extensión..."
                aria-label="Buscar documentos subidos"
                className={`w-full rounded-xl border pl-10 pr-4 py-2 text-xs focus:outline-none transition-colors ${
                  darkMode
                    ? "border-violet-400/28 bg-[#120833]/80 text-white placeholder-violet-300/50 focus:border-violet-300"
                    : "border-violet-300 bg-white text-[#1c103d] placeholder-violet-400 focus:border-violet-600"
                }`}
              />
            </div>

            <div
              className={`inline-flex rounded-xl border p-1 shrink-0 ${
                darkMode
                  ? "border-violet-400/25 bg-[#120833]/80"
                  : "border-violet-300 bg-violet-50/70"
              }`}
            >
              {[
                { id: "all", label: `Todos (${documents.length})` },
                {
                  id: "required",
                  label: `Obligatorios (${documents.filter((d) => d.isRequired).length})`,
                },
                {
                  id: "extra",
                  label: `Adicionales (${documents.filter((d) => !d.isRequired).length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer border-0 transition-all ${
                    categoryFilter === tab.id
                      ? "bg-[#7C4DFF] text-white shadow"
                      : darkMode
                        ? "bg-transparent text-violet-200/75 hover:text-white"
                        : "bg-transparent text-violet-800/80 hover:text-violet-950"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Documents List */}
          {filteredDocuments.length === 0 ? (
            <div
              className={`mt-5 rounded-2xl border border-dashed px-6 py-10 text-center ${
                darkMode
                  ? "border-violet-400/25 bg-[#120833]/45"
                  : "border-violet-300 bg-violet-50/70"
              }`}
            >
              <FolderOpen className="w-9 h-9 mx-auto text-violet-400/75 mb-2.5" />
              <p className="text-sm font-semibold">
                {documents.length === 0
                  ? "Aún no has subido ningún documento"
                  : "No hay documentos que coincidan con tu búsqueda"}
              </p>
              <p className="mt-1 text-xs opacity-70">
                {documents.length === 0
                  ? "Sube tus documentos obligatorios arriba o agrega un soporte adicional para verlos aquí."
                  : "Prueba limpiar el filtro o escribir otro término."}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {filteredDocuments.map((doc) => {
                const slot = getSlotInfo(doc.slotId);
                return (
                  <div
                    key={doc.id}
                    className={`rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      doc.status === "rejected"
                        ? darkMode
                          ? "border-rose-400/50 bg-rose-950/30"
                          : "border-rose-300 bg-rose-50/80"
                        : darkMode
                          ? "border-violet-400/22 bg-[#160B3B]/80 hover:border-violet-300/45"
                          : "border-violet-200 bg-violet-50/60 hover:border-violet-400"
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                          doc.status === "rejected"
                            ? "bg-rose-500/25 border-rose-400/55 text-rose-200"
                            : "bg-[#7C4DFF]/22 border-violet-400/35 text-violet-200"
                        }`}
                      >
                        {doc.status === "rejected" ? (
                          <AlertTriangle className="w-5 h-5" />
                        ) : (
                          <DocTypeIcon doc={doc} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[14px] font-bold truncate max-w-full">
                            {doc.title}
                          </h3>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                              doc.isRequired
                                ? darkMode
                                  ? "border-violet-400/35 bg-[#7C4DFF]/20 text-violet-100"
                                  : "border-violet-300 bg-violet-100 text-violet-900"
                                : darkMode
                                  ? "border-violet-400/20 bg-white/[0.05] text-violet-200/80"
                                  : "border-slate-300 bg-slate-100 text-slate-700"
                            }`}
                          >
                            {doc.isRequired ? "Obligatorio" : slot.shortTitle}
                          </span>
                          <StatusBadge status={doc.status} darkMode={darkMode} />
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] opacity-75">
                          <span className="truncate max-w-[260px]" title={doc.fileName}>
                            {doc.fileName}
                          </span>
                          <span>•</span>
                          <span>{formatFileSize(doc.sizeBytes)}</span>
                          <span>•</span>
                          <span>Subido: {formatUpdateDate(doc.uploadedAt)}</span>
                        </div>

                        {doc.status === "rejected" && (
                          <div
                            className={`mt-1.5 text-[11.5px] flex items-start gap-1.5 ${
                              darkMode ? "text-rose-200" : "text-rose-800"
                            }`}
                          >
                            <AlertTriangle
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                darkMode ? "text-rose-300" : "text-rose-600"
                              }`}
                            />
                            <span>
                              <strong>Advertencia:</strong>{" "}
                              {doc.reviewReason || "Documento rechazado por el staff. Vuelve a subirlo."}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      {isPreviewableDocument(doc) && (
                        <button
                          type="button"
                          onClick={() => handlePreview(doc)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                            darkMode
                              ? "border-violet-400/30 bg-[#251560]/85 text-violet-100 hover:bg-violet-600/45"
                              : "border-violet-300 bg-violet-100 text-violet-900 hover:bg-violet-200"
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        title="Descargar"
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                          darkMode
                            ? "border-violet-400/25 bg-white/[0.05] text-violet-100 hover:bg-violet-500/25"
                            : "border-violet-200 bg-white text-violet-800 hover:bg-violet-100"
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Descargar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(doc)}
                        aria-label={`Eliminar ${doc.fileName}`}
                        title="Eliminar"
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                          darkMode
                            ? "border-rose-400/25 bg-rose-500/[0.08] text-rose-300 hover:bg-rose-500/25"
                            : "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Document Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClosePreview}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060215]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-[22px] border border-violet-300/35 bg-[#150A38]/98 text-white shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-violet-400/20">
                <div className="min-w-0">
                  <h3 className="text-base font-bold truncate">{previewDoc.title}</h3>
                  <p className="text-xs text-violet-200/75 truncate">
                    {previewDoc.fileName} • {formatFileSize(previewDoc.sizeBytes)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {previewUrl && (
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-white/[0.06] hover:bg-violet-500/25 px-3 py-1.5 text-xs font-semibold text-violet-100 no-underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Abrir aparte</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownload(previewDoc)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-[#7C4DFF]/35 hover:bg-[#7C4DFF]/55 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Descargar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClosePreview}
                    aria-label="Cerrar vista previa"
                    className="w-8 h-8 rounded-full border border-violet-300/30 bg-white/[0.06] flex items-center justify-center text-violet-100 hover:bg-violet-500/30 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-[380px] bg-[#0C0524] flex items-center justify-center overflow-auto p-4">
                {previewLoading ? (
                  <p className="text-xs text-violet-200/80">Cargando vista previa...</p>
                ) : !previewUrl ? (
                  <p className="text-xs text-rose-200">No se pudo cargar la vista previa.</p>
                ) : previewDoc.mimeType === "application/pdf" ||
                  previewDoc.extension === "pdf" ? (
                  <iframe
                    src={previewUrl}
                    title={previewDoc.fileName}
                    className="w-full h-[65vh] rounded-xl border border-violet-400/20 bg-white"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt={previewDoc.fileName}
                    className="max-w-full max-h-[65vh] rounded-xl object-contain shadow-lg"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
