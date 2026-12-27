import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Eye,
  Download,
  ExternalLink,
  X,
  Check,
  ShieldCheck,
  FolderOpen,
  MessageSquareWarning,
} from "lucide-react";
import {
  useAllUploadedDocuments,
  groupDocumentsByUser,
  reviewDocument,
  downloadDocument,
  getDocumentObjectUrl,
  formatFileSize,
  isPreviewableDocument,
  getSlotInfo,
} from "../data/documentsStore.js";
import { formatUpdateDate } from "../data/onboardingData.js";
import { getInitials } from "../auth/authLogic.js";

const QUICK_REJECTION_REASONS = [
  "Imagen borrosa o ilegible",
  "Falta una cara del documento de identidad",
  "Archivo incompleto o cortado",
  "Documento desactualizado o incorrecto",
];

function ReviewStatusBadge({ status, darkMode = true }) {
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
  if (status === "rejected") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
          darkMode
            ? "border-rose-400/50 bg-rose-500/22 text-rose-200"
            : "border-rose-300 bg-rose-100 text-rose-800"
        }`}
      >
        <XCircle className="w-3 h-3" />
        Rechazado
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
        En revisión
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
        darkMode
          ? "border-amber-400/40 bg-amber-500/18 text-amber-200"
          : "border-amber-300 bg-amber-100 text-amber-900"
      }`}
    >
      <Clock className="w-3 h-3" />
      Cargado (sin enviar)
    </span>
  );
}

function DocFileIcon({ doc }) {
  const mime = String(doc?.mimeType || "").toLowerCase();
  const ext = String(doc?.extension || "").toLowerCase();
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext)) {
    return <ImageIcon className="w-5 h-5" />;
  }
  return <FileText className="w-5 h-5" />;
}

export default function AdminDocumentos({
  adminUser,
  darkMode = true,
  onDocumentReviewed,
  onNotify,
}) {
  const allDocs = useAllUploadedDocuments();
  const userGroups = useMemo(() => groupDocumentsByUser(allDocs), [allDocs]);

  const [selectedEmail, setSelectedEmail] = useState(
    () => userGroups[0]?.ownerEmail || null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | pending | approved | rejected
  const [rejectingDocId, setRejectingDocId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionError, setRejectionError] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return userGroups.filter((group) => {
      if (statusFilter === "pending" && group.counts.pending === 0) return false;
      if (statusFilter === "approved" && group.counts.approved === 0) return false;
      if (statusFilter === "rejected" && group.counts.rejected === 0) return false;
      if (!q) return true;
      const matchesUser =
        group.ownerName.toLowerCase().includes(q) ||
        group.ownerEmail.toLowerCase().includes(q) ||
        (group.ownerDocument || "").toLowerCase().includes(q);
      const matchesDoc = group.documents.some(
        (d) =>
          (d.title || "").toLowerCase().includes(q) ||
          (d.fileName || "").toLowerCase().includes(q)
      );
      return matchesUser || matchesDoc;
    });
  }, [userGroups, searchQuery, statusFilter]);

  useEffect(() => {
    if (filteredGroups.length === 0) {
      setSelectedEmail(null);
      return;
    }
    const stillVisible = filteredGroups.some((g) => g.ownerEmail === selectedEmail);
    if (!stillVisible) {
      setSelectedEmail(filteredGroups[0].ownerEmail);
    }
  }, [filteredGroups, selectedEmail]);

  const selectedGroup = useMemo(
    () => filteredGroups.find((g) => g.ownerEmail === selectedEmail) || null,
    [filteredGroups, selectedEmail]
  );

  const visibleSelectedDocs = useMemo(() => {
    if (!selectedGroup) return [];
    const sorted = [...selectedGroup.documents].sort((a, b) => {
      if (a.isRequired !== b.isRequired) return a.isRequired ? -1 : 1;
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
    if (statusFilter === "pending") {
      return sorted.filter((d) => d.status === "uploaded" || d.status === "in_review");
    }
    if (statusFilter === "approved") {
      return sorted.filter((d) => d.status === "approved");
    }
    if (statusFilter === "rejected") {
      return sorted.filter((d) => d.status === "rejected");
    }
    return sorted;
  }, [selectedGroup, statusFilter]);

  const globalStats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const d of allDocs) {
      if (d.status === "approved") approved += 1;
      else if (d.status === "rejected") rejected += 1;
      else pending += 1;
    }
    return {
      users: userGroups.length,
      total: allDocs.length,
      pending,
      approved,
      rejected,
    };
  }, [allDocs, userGroups.length]);

  function handleApprove(doc) {
    const updated = reviewDocument({
      docId: doc.id,
      status: "approved",
      reviewedBy: adminUser?.email || "admin@riwi.io",
    });
    if (rejectingDocId === doc.id) {
      setRejectingDocId(null);
      setRejectionReason("");
      setRejectionError("");
    }
    if (updated) {
      onDocumentReviewed?.(updated);
      onNotify?.(`Documento "${doc.title}" de ${selectedGroup?.ownerName || doc.ownerEmail} aprobado.`);
    }
  }

  function handleApproveAllPending() {
    if (!selectedGroup) return;
    const pendingDocs = selectedGroup.documents.filter(
      (d) => d.status !== "approved" && d.status !== "rejected"
    );
    if (pendingDocs.length === 0) return;
    for (const doc of pendingDocs) {
      const updated = reviewDocument({
        docId: doc.id,
        status: "approved",
        reviewedBy: adminUser?.email || "admin@riwi.io",
      });
      if (updated) onDocumentReviewed?.(updated);
    }
    onNotify?.(
      `${pendingDocs.length} documento${pendingDocs.length === 1 ? "" : "s"} de ${selectedGroup.ownerName} aprobado${pendingDocs.length === 1 ? "" : "s"}.`
    );
  }

  function handleStartReject(doc) {
    setRejectingDocId(doc.id);
    setRejectionReason(doc.reviewReason || "");
    setRejectionError("");
  }

  function handleConfirmReject(doc) {
    const reason = rejectionReason.trim();
    if (reason.length < 5) {
      setRejectionError("Indica un motivo claro (mínimo 5 caracteres) para que el aspirante sepa qué corregir.");
      return;
    }
    const updated = reviewDocument({
      docId: doc.id,
      status: "rejected",
      reviewReason: reason,
      reviewedBy: adminUser?.email || "admin@riwi.io",
    });
    setRejectingDocId(null);
    setRejectionReason("");
    setRejectionError("");
    if (updated) {
      onDocumentReviewed?.(updated);
      onNotify?.(
        `Documento "${doc.title}" rechazado. Se notificó al aspirante para volver a subirlo.`
      );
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
        onNotify?.("El archivo binario no está disponible en este navegador.");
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
      onNotify?.(err?.message || "No se pudo descargar el archivo.");
    }
  }

  return (
    <div className="pt-1 pb-6 w-full flex-1 flex flex-col">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
              darkMode
                ? "border-violet-400/35 bg-[#7C4DFF]/20 text-violet-200"
                : "border-violet-300 bg-violet-100 text-violet-800"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Panel de administración • Validación
          </span>
          <h1 className="mt-2.5 text-3xl sm:text-[40px] font-bold tracking-tight leading-tight">
            Revisión de <span className="text-[#8B5CF6]">documentos</span>
          </h1>
          <p
            className={`mt-1.5 text-sm sm:text-[15.5px] ${
              darkMode ? "text-violet-100/85" : "text-[#35206b]/85"
            }`}
          >
            Revisa por aspirante los archivos cargados, apruébalos o recházalos indicando el motivo
            para que el usuario vuelva a subirlos.
          </p>
          <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.75)]" />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Aspirantes",
            value: globalStats.users,
            sub: `${globalStats.total} documento(s) en total`,
            icon: Users,
          },
          {
            label: "Pendientes",
            value: globalStats.pending,
            sub: "Por revisar",
            icon: Clock,
          },
          {
            label: "Aprobados",
            value: globalStats.approved,
            sub: "Validados por staff",
            icon: CheckCircle2,
          },
          {
            label: "Rechazados",
            value: globalStats.rejected,
            sub: "Esperando nueva carga",
            icon: AlertTriangle,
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
              <div className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-[11px] opacity-70">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="mt-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-violet-300/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar aspirante por nombre, correo, documento o archivo..."
            aria-label="Buscar documentos por usuario"
            className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-[13px] focus:outline-none transition-colors ${
              darkMode
                ? "border-violet-400/28 bg-[#150A3A]/85 text-white placeholder-violet-300/50 focus:border-violet-300"
                : "border-violet-300 bg-white/90 text-[#1c103d] placeholder-violet-400 focus:border-violet-600"
            }`}
          />
        </div>

        <div
          className={`inline-flex rounded-xl border p-1 shrink-0 ${
            darkMode
              ? "border-violet-400/25 bg-[#150A3A]/85"
              : "border-violet-300 bg-white/80"
          }`}
        >
          {[
            { id: "all", label: `Todos (${globalStats.total})` },
            { id: "pending", label: `Pendientes (${globalStats.pending})` },
            { id: "approved", label: `Aprobados (${globalStats.approved})` },
            { id: "rejected", label: `Rechazados (${globalStats.rejected})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer border-0 transition-all ${
                statusFilter === tab.id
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

      {/* Main Content: Empty State or 2-Column User -> Documents Workspace */}
      {filteredGroups.length === 0 ? (
        <div
          className={`mt-6 rounded-[22px] border p-10 text-center ${
            darkMode
              ? "riwi-glass-card text-violet-200"
              : "bg-white/85 border-violet-300 text-violet-900"
          }`}
        >
          <FolderOpen className="w-10 h-10 mx-auto text-violet-400 mb-3" />
          <p className="text-base font-bold">
            {allDocs.length === 0
              ? "Aún no hay documentos cargados por aspirantes"
              : "No hay usuarios o documentos que coincidan con este filtro"}
          </p>
          <p className="mt-1.5 text-xs opacity-75 max-w-md mx-auto">
            {allDocs.length === 0
              ? "Cuando un aspirante suba sus archivos en la sección Documentos (/app/documentos), aparecerán aquí agrupados por usuario para que los apruebes o rechaces."
              : "Prueba limpiar la búsqueda o cambiar a la pestaña Todos."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Users List */}
          <aside className="xl:col-span-4 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A78BFA] px-1">
              Usuarios ({filteredGroups.length})
            </div>

            {filteredGroups.map((group) => {
              const isSelected = group.ownerEmail === selectedEmail;
              return (
                <button
                  key={group.ownerEmail}
                  type="button"
                  onClick={() => {
                    setSelectedEmail(group.ownerEmail);
                    setRejectingDocId(null);
                  }}
                  className={`w-full text-left rounded-2xl border p-4 cursor-pointer transition-all backdrop-blur-md ${
                    isSelected
                      ? darkMode
                        ? "border-[#9B7CFF] bg-gradient-to-br from-[#2B176D]/95 to-[#1A0D48]/95 shadow-[0_0_24px_rgba(124,77,255,0.35)]"
                        : "border-violet-600 bg-white shadow-lg"
                      : darkMode
                        ? "border-violet-400/22 bg-[#180C42]/80 hover:border-violet-300/45"
                        : "border-violet-300 bg-white/80 hover:border-violet-500"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border border-violet-200/50 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {getInitials(group.ownerName || group.ownerEmail)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold truncate">{group.ownerName}</div>
                      <div className="text-[11.5px] opacity-75 truncate">{group.ownerEmail}</div>
                      {group.ownerDocument && (
                        <div className="mt-0.5 text-[11px] text-violet-300/85">
                          {group.ownerDocument}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold">
                    <span className="rounded-md border border-violet-400/25 bg-white/[0.06] px-2 py-0.5">
                      {group.counts.requiredUploaded}/3 obligatorios
                    </span>
                    {group.counts.pending > 0 && (
                      <span className="rounded-md border border-sky-400/40 bg-sky-500/20 text-sky-200 px-2 py-0.5">
                        {group.counts.pending} pend.
                      </span>
                    )}
                    {group.counts.approved > 0 && (
                      <span className="rounded-md border border-emerald-400/40 bg-emerald-500/20 text-emerald-200 px-2 py-0.5">
                        {group.counts.approved} aprob.
                      </span>
                    )}
                    {group.counts.rejected > 0 && (
                      <span className="rounded-md border border-rose-400/45 bg-rose-500/22 text-rose-200 px-2 py-0.5">
                        {group.counts.rejected} rech.
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right: Selected User's Documents */}
          <section className="xl:col-span-8">
            {selectedGroup && (
              <div
                className={`rounded-[22px] border p-5 sm:p-6 backdrop-blur-xl ${
                  darkMode
                    ? "riwi-glass-card text-white"
                    : "bg-white/90 border-violet-300 text-[#1c103d] shadow-xl"
                }`}
              >
                {/* Selected User Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-violet-400/20">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7E52FF] to-[#5625C9] border border-violet-200/60 flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-[0_0_18px_rgba(124,77,255,0.45)]">
                      {getInitials(selectedGroup.ownerName || selectedGroup.ownerEmail)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-[19px] font-bold truncate">
                        {selectedGroup.ownerName}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs opacity-80">
                        <span className="truncate">{selectedGroup.ownerEmail}</span>
                        {selectedGroup.ownerDocument && (
                          <>
                            <span>•</span>
                            <span>{selectedGroup.ownerDocument}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {selectedGroup.counts.pending > 0 && (
                    <button
                      type="button"
                      onClick={handleApproveAllPending}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/22 hover:bg-emerald-500/35 px-4 py-2 text-xs font-semibold text-emerald-100 cursor-pointer transition-colors shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar pendientes ({selectedGroup.counts.pending})</span>
                    </button>
                  )}
                </div>

                {/* Documents Cards */}
                <div className="mt-4 space-y-3">
                  {visibleSelectedDocs.map((doc) => {
                    const slot = getSlotInfo(doc.slotId);
                    const isRejecting = rejectingDocId === doc.id;

                    return (
                      <div
                        key={doc.id}
                        className={`rounded-2xl border p-4 transition-all ${
                          doc.status === "rejected"
                            ? darkMode
                              ? "border-rose-400/45 bg-rose-950/25"
                              : "border-rose-300 bg-rose-50/70"
                            : doc.status === "approved"
                              ? darkMode
                                ? "border-emerald-400/35 bg-emerald-950/18"
                                : "border-emerald-300 bg-emerald-50/60"
                              : darkMode
                                ? "border-violet-400/25 bg-[#160B3B]/80"
                                : "border-violet-200 bg-violet-50/60"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#7C4DFF]/22 border border-violet-400/35 flex items-center justify-center text-violet-200 shrink-0">
                              <DocFileIcon doc={doc} />
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-[14.5px] font-bold">{doc.title}</h3>
                                <span
                                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                    doc.isRequired
                                      ? "border-violet-400/35 bg-[#7C4DFF]/20 text-violet-100"
                                      : "border-violet-400/20 bg-white/[0.06] text-violet-200/80"
                                  }`}
                                >
                                  {doc.isRequired ? "Obligatorio" : slot.shortTitle}
                                </span>
                                <ReviewStatusBadge status={doc.status} darkMode={darkMode} />
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] opacity-80">
                                <span className="truncate max-w-[260px]" title={doc.fileName}>
                                  {doc.fileName}
                                </span>
                                <span>•</span>
                                <span>{formatFileSize(doc.sizeBytes)}</span>
                                <span>•</span>
                                <span>Subido: {formatUpdateDate(doc.uploadedAt)}</span>
                              </div>

                              {doc.reviewedAt && (
                                <div className="mt-1 text-[11px] opacity-70">
                                  Revisado por {doc.reviewedBy || "staff"} el{" "}
                                  {formatUpdateDate(doc.reviewedAt)}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {isPreviewableDocument(doc) && (
                              <button
                                type="button"
                                onClick={() => handlePreview(doc)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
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
                              title="Descargar archivo"
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                                darkMode
                                  ? "border-violet-400/25 bg-white/[0.05] text-violet-100 hover:bg-violet-500/25"
                                  : "border-violet-200 bg-white text-violet-800 hover:bg-violet-100"
                              }`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Descargar</span>
                            </button>

                            <button
                              type="button"
                              disabled={doc.status === "approved"}
                              onClick={() => handleApprove(doc)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                                doc.status === "approved"
                                  ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300/65 cursor-not-allowed"
                                  : "border-emerald-400/50 bg-emerald-500/25 text-emerald-100 hover:bg-emerald-500/40 cursor-pointer"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                              <span>Aceptar</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                isRejecting ? setRejectingDocId(null) : handleStartReject(doc)
                              }
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                                isRejecting
                                  ? "border-rose-300 bg-rose-500 text-white"
                                  : "border-rose-400/45 bg-rose-500/20 text-rose-100 hover:bg-rose-500/35"
                              }`}
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Rechazar</span>
                            </button>
                          </div>
                        </div>

                        {/* Existing Rejection Reason Display */}
                        {doc.status === "rejected" && doc.reviewReason && !isRejecting && (
                          <div
                            className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                              darkMode
                                ? "border-rose-400/40 bg-rose-500/14 text-rose-100"
                                : "border-rose-300 bg-rose-100/75 text-rose-950"
                            }`}
                          >
                            <MessageSquareWarning
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                darkMode ? "text-rose-300" : "text-rose-600"
                              }`}
                            />
                            <div>
                              <strong className={darkMode ? "text-rose-200" : "text-rose-800"}>
                                Motivo del rechazo:
                              </strong>{" "}
                              {doc.reviewReason}
                            </div>
                          </div>
                        )}

                        {/* Inline Rejection Reason Form */}
                        <AnimatePresence>
                          {isRejecting && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 rounded-xl border border-rose-400/45 bg-[#230B2C]/85 p-3.5 space-y-2.5">
                                <div className="text-xs font-bold text-rose-200">
                                  Motivo del rechazo (el aspirante verá este mensaje y deberá subir
                                  el archivo de nuevo):
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  {QUICK_REJECTION_REASONS.map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => {
                                        setRejectionReason(preset);
                                        setRejectionError("");
                                      }}
                                      className="rounded-full border border-rose-300/35 bg-rose-500/15 hover:bg-rose-500/30 px-2.5 py-1 text-[11px] text-rose-100 cursor-pointer transition-colors"
                                    >
                                      {preset}
                                    </button>
                                  ))}
                                </div>

                                <textarea
                                  rows={2}
                                  maxLength={240}
                                  value={rejectionReason}
                                  onChange={(e) => {
                                    setRejectionReason(e.target.value);
                                    if (rejectionError) setRejectionError("");
                                  }}
                                  placeholder="Escribe el motivo del rechazo o qué debe corregir el aspirante..."
                                  className="w-full rounded-xl border border-rose-300/35 bg-[#160722]/90 px-3 py-2 text-xs text-white placeholder-rose-200/45 focus:outline-none focus:border-rose-300 resize-none"
                                />

                                {rejectionError && (
                                  <p role="alert" className="text-[11px] text-rose-300">
                                    {rejectionError}
                                  </p>
                                )}

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectingDocId(null);
                                      setRejectionError("");
                                    }}
                                    className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmReject(doc)}
                                    className="rounded-lg bg-rose-500 hover:bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer border-0"
                                  >
                                    Confirmar rechazo
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Inline File Preview Modal */}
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
