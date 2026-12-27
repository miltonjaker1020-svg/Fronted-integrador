import React, { useState, useMemo, useRef } from "react";
import { Reorder, useDragControls, motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Pencil,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Clock,
  Layers,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  ListChecks,
  AlertTriangle,
} from "lucide-react";
import StageIcon from "../components/StageIcon.jsx";
import StageForm from "../components/StageForm.jsx";
import {
  formatMinutesLabel,
  getCategoryLabel,
} from "../data/onboardingData.js";

function StageRowCard({
  stage,
  index,
  totalCount,
  isSelected,
  canReorder,
  isConfirmingDelete,
  darkMode,
  onMoveUp,
  onMoveDown,
  onMoveToPosition,
  onEdit,
  onDuplicate,
  onToggleActive,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
  dragControls,
}) {
  const isFirst = index === 0;
  const isLast = index === totalCount - 1;

  const cardSurface = isSelected
    ? darkMode
      ? "border-[#9B7CFF] bg-gradient-to-br from-[#2B176D]/95 to-[#1A0D48]/95 shadow-[0_0_28px_rgba(124,77,255,0.35)]"
      : "border-violet-600 bg-white shadow-[0_0_20px_rgba(124,77,255,0.2)]"
    : darkMode
      ? "border-violet-400/25 bg-[#190D46]/80 hover:border-violet-300/45"
      : "border-violet-300/80 bg-white/85 hover:border-violet-400";

  return (
    <div
      className={`rounded-[18px] border p-4 transition-all backdrop-blur-md ${cardSurface} ${
        !stage.isActive ? "opacity-75" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Ordering Column: Drag Handle + Up/Down + Direct Position Selector */}
        <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
          {canReorder && dragControls ? (
            <button
              type="button"
              onPointerDown={(e) => dragControls.start(e)}
              aria-label={`Arrastrar para reordenar ${stage.name}`}
              title="Arrastra para reordenar"
              className={`p-1 rounded-lg cursor-grab active:cursor-grabbing border-0 bg-transparent transition-colors touch-none ${
                darkMode
                  ? "text-violet-300/65 hover:text-white hover:bg-violet-500/20"
                  : "text-violet-500 hover:text-violet-900 hover:bg-violet-100"
              }`}
            >
              <GripVertical className="w-4 h-4" />
            </button>
          ) : (
            <span
              title="Limpia la búsqueda o filtro para arrastrar"
              className="p-1 text-violet-400/35"
            >
              <GripVertical className="w-4 h-4" />
            </span>
          )}

          {/* Up / Down buttons */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              disabled={!canReorder || isFirst}
              onClick={onMoveUp}
              aria-label={`Subir etapa ${stage.name}`}
              title="Subir una posición"
              className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors ${
                !canReorder || isFirst
                  ? "border-violet-400/15 bg-transparent text-violet-400/25 cursor-not-allowed"
                  : darkMode
                    ? "border-violet-400/30 bg-[#23135C]/85 text-violet-100 hover:bg-[#7C4DFF] hover:border-violet-300 cursor-pointer"
                    : "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-600 hover:text-white cursor-pointer"
              }`}
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={!canReorder || isLast}
              onClick={onMoveDown}
              aria-label={`Bajar etapa ${stage.name}`}
              title="Bajar una posición"
              className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors ${
                !canReorder || isLast
                  ? "border-violet-400/15 bg-transparent text-violet-400/25 cursor-not-allowed"
                  : darkMode
                    ? "border-violet-400/30 bg-[#23135C]/85 text-violet-100 hover:bg-[#7C4DFF] hover:border-violet-300 cursor-pointer"
                    : "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-600 hover:text-white cursor-pointer"
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stage Icon + Order Pill */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div
            className={`relative w-11 h-11 rounded-2xl flex items-center justify-center border ${
              stage.isActive
                ? "bg-gradient-to-br from-[#7E52FF]/90 to-[#5625C9]/90 border-violet-300/60 text-white shadow-[0_0_16px_rgba(124,77,255,0.38)]"
                : darkMode
                  ? "bg-[#221454]/70 border-violet-400/25 text-violet-300/60"
                  : "bg-violet-100 border-violet-200 text-violet-500"
            }`}
          >
            <StageIcon name={stage.icon} className="w-5 h-5" />
          </div>

          {canReorder ? (
            <select
              aria-label={`Orden de etapa ${stage.name}`}
              value={stage.order}
              onChange={(e) => onMoveToPosition(Number(e.target.value) - 1)}
              title="Cambiar posición directamente"
              className={`rounded-md border px-1 py-0.5 text-[11px] font-bold text-center cursor-pointer focus:outline-none ${
                darkMode
                  ? "border-violet-400/35 bg-[#120833] text-violet-200 hover:border-violet-300"
                  : "border-violet-300 bg-violet-50 text-violet-900"
              }`}
            >
              {Array.from({ length: totalCount }, (_, i) => i + 1).map((pos) => (
                <option
                  key={pos}
                  value={pos}
                  className={darkMode ? "bg-[#150A3A] text-white" : "bg-white text-[#1c103d]"}
                >
                  #{pos}
                </option>
              ))}
            </select>
          ) : (
            <span className="rounded-md border border-violet-400/25 bg-[#120833]/70 px-1.5 py-0.5 text-[11px] font-bold text-violet-200">
              #{stage.order}
            </span>
          )}
        </div>

        {/* Stage Info & Actions */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15.5px] font-bold leading-snug truncate max-w-full">
                  {stage.name}
                </h3>
                <button
                  type="button"
                  onClick={onToggleActive}
                  title={stage.isActive ? "Haz clic para ocultar etapa" : "Haz clic para activar etapa"}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold border cursor-pointer transition-colors ${
                    stage.isActive
                      ? "bg-emerald-500/18 border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/28"
                      : "bg-slate-500/20 border-slate-400/35 text-slate-300 hover:bg-slate-500/30"
                  }`}
                >
                  {stage.isActive ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Activa
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                      Oculta
                    </>
                  )}
                </button>
              </div>
              <p
                className={`mt-0.5 text-[12px] font-medium ${
                  darkMode ? "text-violet-300/85" : "text-violet-700"
                }`}
              >
                {stage.subtitle}
              </p>
            </div>

            {/* Action icon buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onEdit}
                aria-label={`Editar etapa ${stage.name}`}
                title="Editar etapa"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer transition-colors ${
                  isSelected
                    ? "border-violet-300 bg-[#7C4DFF] text-white"
                    : darkMode
                      ? "border-violet-400/30 bg-[#251560]/80 text-violet-100 hover:bg-violet-600/50"
                      : "border-violet-300 bg-violet-50 text-violet-900 hover:bg-violet-200"
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Editar</span>
              </button>

              <button
                type="button"
                onClick={onDuplicate}
                aria-label={`Duplicar etapa ${stage.name}`}
                title="Duplicar etapa"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                  darkMode
                    ? "border-violet-400/25 bg-white/[0.04] text-violet-200 hover:bg-violet-500/25 hover:text-white"
                    : "border-violet-200 bg-white text-violet-700 hover:bg-violet-100"
                }`}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onToggleActive}
                aria-label={stage.isActive ? `Ocultar etapa ${stage.name}` : `Activar etapa ${stage.name}`}
                title={stage.isActive ? "Ocultar de la ruta" : "Mostrar en la ruta"}
                className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                  darkMode
                    ? "border-violet-400/25 bg-white/[0.04] text-violet-200 hover:bg-violet-500/25 hover:text-white"
                    : "border-violet-200 bg-white text-violet-700 hover:bg-violet-100"
                }`}
              >
                {stage.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={onRequestDelete}
                aria-label={`Eliminar etapa ${stage.name}`}
                title="Eliminar etapa"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                  darkMode
                    ? "border-rose-400/25 bg-rose-500/[0.06] text-rose-300/85 hover:bg-rose-500/25 hover:text-rose-200"
                    : "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p
            className={`mt-2 text-[12.5px] leading-relaxed line-clamp-2 ${
              darkMode ? "text-violet-100/80" : "text-[#35206b]/85"
            }`}
          >
            {stage.description}
          </p>

          {/* Meta badges */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                darkMode
                  ? "border-violet-400/22 bg-[#261662]/75 text-violet-200"
                  : "border-violet-200 bg-violet-50 text-violet-800"
              }`}
            >
              <Layers className="w-3 h-3 text-violet-300" />
              {getCategoryLabel(stage.category)}
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                darkMode
                  ? "border-violet-400/22 bg-[#261662]/75 text-violet-200"
                  : "border-violet-200 bg-violet-50 text-violet-800"
              }`}
            >
              <Clock className="w-3 h-3 text-violet-300" />
              {formatMinutesLabel(stage.estimatedMinutes)}
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                stage.isRequired
                  ? darkMode
                    ? "border-violet-400/30 bg-[#7C4DFF]/20 text-violet-100"
                    : "border-violet-300 bg-violet-100 text-violet-900"
                  : darkMode
                    ? "border-violet-400/18 bg-white/[0.04] text-violet-200/75"
                    : "border-slate-200 bg-slate-100 text-slate-700"
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              {stage.isRequired ? "Obligatoria" : "Opcional"}
            </span>

            {Array.isArray(stage.checklist) && stage.checklist.length > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  darkMode
                    ? "border-violet-400/22 bg-[#261662]/75 text-violet-200"
                    : "border-violet-200 bg-violet-50 text-violet-800"
                }`}
              >
                <ListChecks className="w-3 h-3 text-violet-300" />
                {stage.checklist.length} {stage.checklist.length === 1 ? "requisito" : "requisitos"}
              </span>
            )}
          </div>

          {/* Inline Delete Confirmation */}
          <AnimatePresence>
            {isConfirmingDelete && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-rose-400/40 bg-rose-950/55 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-100">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
                    <span>
                      ¿Eliminar <strong>{stage.name}</strong>? Esta acción ajustará el orden de las
                      demás etapas.
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onCancelDelete}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 font-semibold text-white hover:bg-white/20 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={onConfirmDelete}
                      className="rounded-lg bg-rose-500 px-3 py-1 font-semibold text-white hover:bg-rose-600 cursor-pointer border-0"
                    >
                      Sí, eliminar
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function DraggableStageItem(props) {
  const dragControls = useDragControls();
  return (
    <Reorder.Item
      value={props.stage}
      dragListener={false}
      dragControls={dragControls}
      className="list-none"
    >
      <StageRowCard {...props} dragControls={dragControls} />
    </Reorder.Item>
  );
}

function DraggablePreviewPill({
  stage,
  index,
  isLast,
  isEditing,
  darkMode,
  onSelectEdit,
}) {
  const draggedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <Reorder.Item
      value={stage.id}
      onDragStart={() => {
        draggedRef.current = true;
        setIsDragging(true);
      }}
      onDragEnd={() => {
        setIsDragging(false);
        setTimeout(() => {
          draggedRef.current = false;
        }, 140);
      }}
      whileDrag={{
        scale: 1.06,
        zIndex: 30,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="list-none flex items-center gap-2 shrink-0 select-none"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          if (draggedRef.current) return;
          onSelectEdit();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectEdit();
          }
        }}
        title="Arrastra para mover de posición o haz clic para editar"
        aria-label={`Fase ${index + 1}: ${stage.name}. Arrastra para cambiar el orden`}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shrink-0 cursor-grab active:cursor-grabbing transition-colors ${
          isDragging
            ? "border-violet-200 bg-gradient-to-r from-[#7C4DFF] to-[#6333EA] text-white shadow-[0_12px_28px_rgba(124,77,255,0.65)] ring-2 ring-violet-300/60"
            : isEditing
              ? "border-violet-200 bg-[#7C4DFF] text-white shadow-[0_0_14px_rgba(124,77,255,0.65)]"
              : darkMode
                ? "border-violet-400/35 bg-[#251560]/90 text-violet-100 hover:border-violet-300 hover:bg-[#2F1B78]"
                : "border-violet-300 bg-violet-50 text-violet-900 hover:bg-violet-100"
        }`}
      >
        <GripVertical
          className={`w-3.5 h-3.5 shrink-0 ${
            isDragging || isEditing ? "text-white/85" : "text-violet-300/70"
          }`}
        />
        <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10.5px] font-bold">
          {index + 1}
        </span>
        <StageIcon name={stage.icon} className="w-3.5 h-3.5 shrink-0" />
        <span className="max-w-[160px] truncate">{stage.name}</span>
      </div>

      {!isLast && (
        <ArrowRight
          className={`w-3.5 h-3.5 text-violet-400/70 shrink-0 pointer-events-none transition-opacity ${
            isDragging ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
    </Reorder.Item>
  );
}

export default function AdminEtapas({
  stages,
  darkMode = true,
  onCreateStage,
  onUpdateStage,
  onDeleteStage,
  onMoveStage,
  onReorderStagesList,
  onToggleStageActive,
  onDuplicateStage,
  onResetStages,
  onPreviewRoute,
}) {
  const [editingStageId, setEditingStageId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const formPanelRef = useRef(null);

  const editingStage = useMemo(
    () => stages.find((s) => s.id === editingStageId) || null,
    [stages, editingStageId]
  );

  const activeStages = useMemo(
    () => stages.filter((s) => s.isActive !== false),
    [stages]
  );

  const activeStageIds = useMemo(
    () => activeStages.map((s) => s.id),
    [activeStages]
  );

  const stats = useMemo(() => {
    const requiredCount = stages.filter((s) => s.isRequired !== false).length;
    const totalMinutes = activeStages.reduce(
      (sum, s) => sum + (Number(s.estimatedMinutes) || 0),
      0
    );
    return {
      total: stages.length,
      active: activeStages.length,
      inactive: stages.length - activeStages.length,
      required: requiredCount,
      totalMinutes,
    };
  }, [stages, activeStages]);

  const isFiltered = searchQuery.trim() !== "" || statusFilter !== "all";

  const visibleStages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stages.filter((stage) => {
      if (statusFilter === "active" && !stage.isActive) return false;
      if (statusFilter === "inactive" && stage.isActive) return false;
      if (!q) return true;
      return (
        stage.name.toLowerCase().includes(q) ||
        (stage.subtitle || "").toLowerCase().includes(q) ||
        (stage.description || "").toLowerCase().includes(q)
      );
    });
  }, [stages, searchQuery, statusFilter]);

  function handleStartCreate() {
    setEditingStageId(null);
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function handleStartEdit(stageId) {
    setEditingStageId(stageId);
    setConfirmDeleteId(null);
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function handleFormSubmit(payload, targetOrder) {
    if (editingStage) {
      onUpdateStage(payload, targetOrder);
      setEditingStageId(null);
    } else {
      onCreateStage(payload, targetOrder);
    }
  }

  function handleConfirmDelete(stageId) {
    onDeleteStage(stageId);
    if (editingStageId === stageId) {
      setEditingStageId(null);
    }
    setConfirmDeleteId(null);
  }

  function handleReorderActivePreview(nextActiveIds) {
    const stageById = new Map(stages.map((s) => [s.id, s]));
    let activeCursor = 0;
    const merged = stages.map((stage) =>
      stage.isActive === false ? stage : stageById.get(nextActiveIds[activeCursor++]) || stage
    );
    onReorderStagesList(merged);
  }

  return (
    <div className="pt-1 pb-6 w-full flex-1 flex flex-col">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
              darkMode
                ? "border-violet-400/35 bg-[#7C4DFF]/20 text-violet-200"
                : "border-violet-300 bg-violet-100 text-violet-800"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Panel de administración
          </span>
          <h1 className="mt-2.5 text-3xl sm:text-[40px] font-bold tracking-tight leading-tight">
            Administración de <span className="text-[#8B5CF6]">etapas</span>
          </h1>
          <p
            className={`mt-1.5 text-sm sm:text-[15.5px] ${
              darkMode ? "text-violet-100/85" : "text-[#35206b]/85"
            }`}
          >
            Crea, edita y organiza el orden de las fases de la ruta de ingreso en Riwi.
          </p>
          <div className="mt-3.5 h-[3.5px] w-16 rounded-full bg-gradient-to-r from-[#7C4DFF] to-[#A78BFA] shadow-[0_0_12px_rgba(139,92,246,0.75)]" />
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-950/60 px-3.5 py-1.5 text-xs text-amber-100">
              <span>¿Restablecer etapas base?</span>
              <button
                type="button"
                onClick={() => {
                  onResetStages();
                  setEditingStageId(null);
                  setConfirmReset(false);
                }}
                className="rounded-full bg-amber-500 px-2.5 py-0.5 font-bold text-[#140a38] cursor-pointer border-0"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white cursor-pointer border-0"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                darkMode
                  ? "border-violet-400/30 bg-[#1B0F47]/80 text-violet-200 hover:bg-violet-500/20 hover:text-white"
                  : "border-violet-300 bg-white/80 text-violet-900 hover:bg-violet-100"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPreviewRoute}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/35 bg-[#24145D]/90 text-violet-100 hover:bg-violet-600/35"
                : "border-violet-300 bg-violet-100 text-violet-900 hover:bg-violet-200"
            }`}
          >
            <span>Ver en Mi progreso</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nueva etapa</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Total de etapas",
            value: stats.total,
            sub: "Configuradas",
            icon: Layers,
          },
          {
            label: "Etapas activas",
            value: stats.active,
            sub: `${stats.inactive} oculta${stats.inactive === 1 ? "" : "s"}`,
            icon: CheckCircle2,
          },
          {
            label: "Obligatorias",
            value: stats.required,
            sub: "Desbloqueo secuencial",
            icon: ShieldCheck,
          },
          {
            label: "Duración total",
            value: formatMinutesLabel(stats.totalMinutes),
            sub: "Suma de etapas activas",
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
              <div className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight">{kpi.value}</div>
              <div className="mt-0.5 text-[11px] opacity-70">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Live Ordered Route Preview */}
      <div
        className={`mt-4 rounded-2xl border px-4 py-3.5 backdrop-blur-md ${
          darkMode
            ? "border-violet-400/25 bg-[#160B3B]/80"
            : "border-violet-300 bg-white/75"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#A78BFA]">
            Vista previa del orden activo en la ruta ({activeStages.length}{" "}
            {activeStages.length === 1 ? "fase" : "fases"})
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] opacity-80">
            <GripVertical className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span>Agarra y arrastra cualquier cajita para cambiar el orden</span>
          </span>
        </div>

        {activeStages.length === 0 ? (
          <div className="text-xs text-amber-300/90 py-1">
            No hay etapas activas. Activa al menos una etapa para mostrarla en la ruta de onboarding.
          </div>
        ) : (
          <Reorder.Group
            axis="x"
            values={activeStageIds}
            onReorder={handleReorderActivePreview}
            className="flex items-center gap-2 overflow-x-auto py-2 px-1 m-0"
          >
            {activeStages.map((stage, idx) => (
              <DraggablePreviewPill
                key={stage.id}
                stage={stage}
                index={idx}
                isLast={idx === activeStages.length - 1}
                isEditing={editingStageId === stage.id}
                darkMode={darkMode}
                onSelectEdit={() => handleStartEdit(stage.id)}
              />
            ))}
          </Reorder.Group>
        )}
      </div>

      {/* Main 2-Column Workspace: Stage List + Creation/Editing Form */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Stage List & Ordering Controls */}
        <section className="xl:col-span-7 space-y-4">
          {/* Search + Status Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-violet-300/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar etapa por nombre, subtítulo o descripción..."
                aria-label="Buscar etapas"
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
                { id: "all", label: `Todas (${stats.total})` },
                { id: "active", label: `Activas (${stats.active})` },
                { id: "inactive", label: `Ocultas (${stats.inactive})` },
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

          {isFiltered && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-400/25 bg-[#201152]/75 px-3.5 py-2 text-xs text-violet-200">
              <span>
                Mostrando {visibleStages.length} de {stages.length} etapas. Limpia el filtro para
                habilitar el reordenamiento.
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="text-violet-100 underline font-semibold bg-transparent border-0 cursor-pointer"
              >
                Mostrar todas
              </button>
            </div>
          )}

          {/* Stage Cards List */}
          {visibleStages.length === 0 ? (
            <div
              className={`rounded-2xl border p-8 text-center ${
                darkMode
                  ? "riwi-glass-card text-violet-200"
                  : "bg-white/80 border-violet-300 text-violet-900"
              }`}
            >
              <Layers className="w-8 h-8 mx-auto text-violet-400 mb-2" />
              <p className="text-sm font-semibold">
                {stages.length === 0
                  ? "Aún no hay etapas configuradas"
                  : "No se encontraron etapas con ese filtro"}
              </p>
              <p className="mt-1 text-xs opacity-75">
                {stages.length === 0
                  ? "Usa el formulario para crear la primera fase del onboarding."
                  : "Prueba con otro término de búsqueda o cambia el filtro de estado."}
              </p>
            </div>
          ) : !isFiltered ? (
            <Reorder.Group
              axis="y"
              values={stages}
              onReorder={onReorderStagesList}
              className="space-y-3 p-0 m-0"
            >
              {stages.map((stage, index) => (
                <DraggableStageItem
                  key={stage.id}
                  stage={stage}
                  index={index}
                  totalCount={stages.length}
                  isSelected={editingStageId === stage.id}
                  canReorder={true}
                  isConfirmingDelete={confirmDeleteId === stage.id}
                  darkMode={darkMode}
                  onMoveUp={() => onMoveStage(index, index - 1)}
                  onMoveDown={() => onMoveStage(index, index + 1)}
                  onMoveToPosition={(targetIndex) => onMoveStage(index, targetIndex)}
                  onEdit={() => handleStartEdit(stage.id)}
                  onDuplicate={() => onDuplicateStage(stage.id)}
                  onToggleActive={() => onToggleStageActive(stage.id)}
                  onRequestDelete={() =>
                    setConfirmDeleteId((cur) => (cur === stage.id ? null : stage.id))
                  }
                  onConfirmDelete={() => handleConfirmDelete(stage.id)}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                />
              ))}
            </Reorder.Group>
          ) : (
            <div className="space-y-3">
              {visibleStages.map((stage) => {
                const realIndex = stages.findIndex((s) => s.id === stage.id);
                return (
                  <StageRowCard
                    key={stage.id}
                    stage={stage}
                    index={realIndex}
                    totalCount={stages.length}
                    isSelected={editingStageId === stage.id}
                    canReorder={false}
                    isConfirmingDelete={confirmDeleteId === stage.id}
                    darkMode={darkMode}
                    onMoveUp={() => {}}
                    onMoveDown={() => {}}
                    onMoveToPosition={() => {}}
                    onEdit={() => handleStartEdit(stage.id)}
                    onDuplicate={() => onDuplicateStage(stage.id)}
                    onToggleActive={() => onToggleStageActive(stage.id)}
                    onRequestDelete={() =>
                      setConfirmDeleteId((cur) => (cur === stage.id ? null : stage.id))
                    }
                    onConfirmDelete={() => handleConfirmDelete(stage.id)}
                    onCancelDelete={() => setConfirmDeleteId(null)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Creation / Editing Form Panel */}
        <aside ref={formPanelRef} className="xl:col-span-5 xl:sticky xl:top-4">
          <StageForm
            mode={editingStage ? "edit" : "create"}
            initialStage={editingStage}
            totalStages={stages.length}
            darkMode={darkMode}
            onSubmit={handleFormSubmit}
            onCancel={() => setEditingStageId(null)}
          />
        </aside>
      </div>
    </div>
  );
}
