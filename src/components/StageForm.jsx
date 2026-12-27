import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Save,
  X,
  Check,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ListChecks,
  Sliders,
  Upload,
  Trash2,
  ImagePlus,
} from "lucide-react";
import {
  STAGE_ICON_OPTIONS,
  STAGE_CATEGORY_OPTIONS,
} from "../data/onboardingData.js";
import {
  useCustomIcons,
  addCustomIcon,
  removeCustomIcon,
  processUploadedIconFile,
} from "../data/customIcons.js";
import StageIcon from "./StageIcon.jsx";

function buildInitialValues(initialStage, totalStages) {
  if (initialStage) {
    return {
      name: initialStage.name || "",
      subtitle: initialStage.subtitle || "",
      description: initialStage.description || "",
      icon: initialStage.icon || "clipboard-list",
      category: initialStage.category || "evaluacion",
      estimatedMinutes:
        initialStage.estimatedMinutes !== undefined && initialStage.estimatedMinutes !== null
          ? String(initialStage.estimatedMinutes)
          : "",
      estimatedResponseTime: initialStage.estimatedResponseTime || "24 a 48 horas hábiles",
      nextStep: initialStage.nextStep || "",
      order: initialStage.order || 1,
      isRequired: initialStage.isRequired !== false,
      isActive: initialStage.isActive !== false,
      prepTitle: initialStage.prepTitle || "PREPÁRATE ASÍ",
      checklist: Array.isArray(initialStage.checklist) ? [...initialStage.checklist] : [],
      tip: initialStage.tip || "",
      ctaLabel: initialStage.ctaLabel || "",
    };
  }

  return {
    name: "",
    subtitle: "",
    description: "",
    icon: "book-open",
    category: "induccion",
    estimatedMinutes: "30",
    estimatedResponseTime: "24 a 48 horas hábiles",
    nextStep: "",
    order: totalStages + 1,
    isRequired: true,
    isActive: true,
    prepTitle: "PREPÁRATE ASÍ",
    checklist: [],
    tip: "",
    ctaLabel: "Completar etapa",
  };
}

export default function StageForm({
  mode = "create",
  initialStage = null,
  totalStages = 0,
  darkMode = true,
  onSubmit,
  onCancel,
}) {
  const isEditing = mode === "edit" && Boolean(initialStage);
  const maxOrder = isEditing ? Math.max(1, totalStages) : totalStages + 1;

  const [form, setForm] = useState(() => buildInitialValues(initialStage, totalStages));
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [errors, setErrors] = useState({});
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [iconUploadError, setIconUploadError] = useState("");
  const [iconUploadNotice, setIconUploadNotice] = useState("");
  const [customIconLabel, setCustomIconLabel] = useState("");
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);
  const [isDraggingIconFile, setIsDraggingIconFile] = useState(false);
  const nameInputRef = useRef(null);
  const iconFileInputRef = useRef(null);
  const customIcons = useCustomIcons();

  useEffect(() => {
    setForm(buildInitialValues(initialStage, totalStages));
    setNewChecklistItem("");
    setErrors({});
  }, [initialStage?.id, mode, totalStages]);

  useEffect(() => {
    if (isEditing && initialStage?.order) {
      setForm((prev) =>
        prev.order === initialStage.order ? prev : { ...prev, order: initialStage.order }
      );
    }
  }, [isEditing, initialStage?.order]);

  useEffect(() => {
    if (isEditing && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [isEditing, initialStage?.id]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleAddChecklistItem() {
    const trimmed = newChecklistItem.trim();
    if (!trimmed) return;
    if (form.checklist.length >= 8) return;
    setForm((prev) => ({
      ...prev,
      checklist: [...prev.checklist, trimmed],
    }));
    setNewChecklistItem("");
  }

  function handleRemoveChecklistItem(index) {
    setForm((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, idx) => idx !== index),
    }));
  }

  async function handleIconFileSelected(file) {
    if (!file) return;
    setIconUploadError("");
    setIconUploadNotice("");
    setIsUploadingIcon(true);
    try {
      const processed = await processUploadedIconFile(file);
      const savedIcon = addCustomIcon({
        label: customIconLabel.trim() || processed.label,
        dataUrl: processed.dataUrl,
      });
      handleChange("icon", savedIcon.id);
      setCustomIconLabel("");
      setIconUploadNotice(`Icono "${savedIcon.label}" guardado permanentemente.`);
      setTimeout(() => {
        setIconUploadNotice((cur) =>
          cur === `Icono "${savedIcon.label}" guardado permanentemente.` ? "" : cur
        );
      }, 3600);
    } catch (err) {
      setIconUploadError(err?.message || "No se pudo subir el icono.");
    } finally {
      setIsUploadingIcon(false);
      if (iconFileInputRef.current) {
        iconFileInputRef.current.value = "";
      }
    }
  }

  function handleDeleteCustomIcon(iconId, e) {
    e.stopPropagation();
    removeCustomIcon(iconId);
    if (form.icon === iconId) {
      handleChange("icon", "clipboard-list");
    }
  }

  function validate() {
    const nextErrors = {};
    const name = form.name.trim();
    const subtitle = form.subtitle.trim();
    const description = form.description.trim();

    if (name.length < 3) {
      nextErrors.name = "Ingresa un nombre de al menos 3 caracteres.";
    } else if (name.length > 80) {
      nextErrors.name = "El nombre no puede superar los 80 caracteres.";
    }

    if (subtitle.length < 2) {
      nextErrors.subtitle = "Agrega un subtítulo breve para mostrar en la ruta.";
    } else if (subtitle.length > 100) {
      nextErrors.subtitle = "El subtítulo no puede superar los 100 caracteres.";
    }

    if (description.length < 10) {
      nextErrors.description = "Describe en al menos 10 caracteres en qué consiste la etapa.";
    } else if (description.length > 360) {
      nextErrors.description = "La descripción no puede superar los 360 caracteres.";
    }

    if (form.estimatedMinutes !== "") {
      const mins = Number(form.estimatedMinutes);
      if (Number.isNaN(mins) || mins < 0 || mins > 2000) {
        nextErrors.estimatedMinutes = "Ingresa un valor entre 0 y 2000 minutos.";
      }
    }

    const orderNum = Number(form.order);
    if (Number.isNaN(orderNum) || orderNum < 1 || orderNum > maxOrder) {
      nextErrors.order = `El orden debe estar entre 1 y ${maxOrder}.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const mins = form.estimatedMinutes === "" ? 0 : Math.round(Number(form.estimatedMinutes));
    const cleanedChecklist = form.checklist.map((item) => item.trim()).filter(Boolean);

    // Sync chips so updates to duration/required reflect immediately in the modal
    let nextChips;
    if (
      isEditing &&
      Array.isArray(initialStage?.chips) &&
      initialStage.chips.length > 0 &&
      mins === (initialStage.estimatedMinutes || 0) &&
      form.isRequired === (initialStage.isRequired !== false)
    ) {
      nextChips = initialStage.chips;
    } else {
      nextChips = [];
      if (mins > 0) {
        nextChips.push({ icon: "clock", label: `${mins} min estimados` });
      }
      nextChips.push({
        icon: form.isRequired ? "shield-check" : "lock-open",
        label: form.isRequired ? "Etapa obligatoria" : "Etapa opcional",
      });
    }

    const payload = {
      ...(isEditing ? initialStage : {}),
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      icon: form.icon,
      category: form.category,
      estimatedMinutes: mins,
      estimatedResponseTime: form.estimatedResponseTime.trim() || "24 a 48 horas hábiles",
      nextStep: form.nextStep.trim(),
      updatedAt: new Date().toISOString(),
      isRequired: form.isRequired,
      isActive: form.isActive,
      prepTitle: form.prepTitle.trim() || "PREPÁRATE ASÍ",
      checklist: cleanedChecklist,
      tip: form.tip.trim(),
      ctaLabel: form.ctaLabel.trim() || "Completar etapa",
      chips: nextChips,
    };

    onSubmit(payload, Number(form.order));

    if (!isEditing) {
      setForm(buildInitialValues(null, totalStages + 1));
      setNewChecklistItem("");
      setErrors({});
    }
  }

  function handleReset() {
    if (isEditing) {
      onCancel();
    } else {
      setForm(buildInitialValues(null, totalStages));
      setNewChecklistItem("");
      setErrors({});
    }
  }

  const inputBase = darkMode
    ? "w-full rounded-xl border border-violet-400/28 bg-[#120833]/80 px-3.5 py-2.5 text-[13px] text-white placeholder-violet-300/45 focus:outline-none focus:border-violet-300/85 focus:bg-[#190C44]/95 transition-colors"
    : "w-full rounded-xl border border-violet-300 bg-white/90 px-3.5 py-2.5 text-[13px] text-[#1c103d] placeholder-violet-400/80 focus:outline-none focus:border-violet-600 transition-colors";

  const labelClass = darkMode
    ? "block text-[11.5px] font-semibold text-violet-100/90 mb-1.5"
    : "block text-[11.5px] font-semibold text-[#2d1766] mb-1.5";

  return (
    <div
      className={`rounded-[22px] border p-5 sm:p-6 transition-all ${
        darkMode
          ? "riwi-glass-card text-white"
          : "bg-white/85 border-violet-300 text-[#1c103d] shadow-xl backdrop-blur-xl"
      }`}
    >
      {/* Form Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-violet-400/20">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider border ${
              isEditing
                ? "bg-amber-500/18 border-amber-400/40 text-amber-200"
                : "bg-[#7C4DFF]/25 border-violet-400/40 text-violet-200"
            }`}
          >
            <Sparkles className="w-3 h-3" />
            {isEditing ? `Editando etapa #${initialStage.order}` : "Nueva etapa"}
          </span>
          <h2 className="mt-2 text-[19px] font-bold tracking-tight">
            {isEditing ? "Editar etapa de onboarding" : "Crear nueva etapa"}
          </h2>
          <p
            className={`mt-0.5 text-[12px] ${
              darkMode ? "text-violet-200/75" : "text-[#493280]/80"
            }`}
          >
            {isEditing
              ? "Actualiza los datos, requisitos o posición de esta fase."
              : "Define los detalles y el orden inicial para integrarla a la ruta."}
          </p>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar edición"
            className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
              darkMode
                ? "border-violet-400/30 bg-white/[0.05] text-violet-200 hover:bg-violet-500/25 hover:text-white"
                : "border-violet-300 bg-violet-50 text-violet-700 hover:bg-violet-100"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {/* Stage Name */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="stage-name" className={labelClass}>
              Nombre de la etapa <span className="text-rose-400">*</span>
            </label>
            <span className="text-[10.5px] text-violet-300/60">{form.name.length}/80</span>
          </div>
          <input
            ref={nameInputRef}
            id="stage-name"
            type="text"
            maxLength={80}
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="Ej. Entrevista técnica inicial"
            className={`${inputBase} ${errors.name ? "!border-rose-400" : ""}`}
          />
          {errors.name && (
            <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] text-rose-300">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.name}
            </p>
          )}
        </div>

        {/* Subtitle */}
        <div>
          <label htmlFor="stage-subtitle" className={labelClass}>
            Subtítulo corto <span className="text-rose-400">*</span>
          </label>
          <input
            id="stage-subtitle"
            type="text"
            maxLength={100}
            value={form.subtitle}
            onChange={(e) => handleChange("subtitle", e.target.value)}
            placeholder="Ej. Sesión en vivo con mentor"
            className={`${inputBase} ${errors.subtitle ? "!border-rose-400" : ""}`}
          />
          {errors.subtitle && (
            <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] text-rose-300">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.subtitle}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="stage-description" className={labelClass}>
              Descripción <span className="text-rose-400">*</span>
            </label>
            <span className="text-[10.5px] text-violet-300/60">{form.description.length}/360</span>
          </div>
          <textarea
            id="stage-description"
            rows={3}
            maxLength={360}
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Explica al aspirante en qué consiste esta etapa y qué logrará al completarla..."
            className={`${inputBase} resize-none leading-relaxed ${
              errors.description ? "!border-rose-400" : ""
            }`}
          />
          {errors.description && (
            <p role="alert" className="mt-1 flex items-center gap-1 text-[11px] text-rose-300">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {errors.description}
            </p>
          )}
        </div>

        {/* Category + Order + Estimated Minutes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="stage-category" className={labelClass}>
              Categoría
            </label>
            <select
              id="stage-category"
              value={form.category}
              onChange={(e) => handleChange("category", e.target.value)}
              className={inputBase}
            >
              {STAGE_CATEGORY_OPTIONS.map((cat) => (
                <option
                  key={cat.id}
                  value={cat.id}
                  className={darkMode ? "bg-[#150A3A] text-white" : "bg-white text-[#1c103d]"}
                >
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="stage-order" className={labelClass}>
              Posición / Orden
            </label>
            <select
              id="stage-order"
              value={form.order}
              onChange={(e) => handleChange("order", Number(e.target.value))}
              className={`${inputBase} ${errors.order ? "!border-rose-400" : ""}`}
            >
              {Array.from({ length: maxOrder }, (_, idx) => idx + 1).map((pos) => (
                <option
                  key={pos}
                  value={pos}
                  className={darkMode ? "bg-[#150A3A] text-white" : "bg-white text-[#1c103d]"}
                >
                  #{pos} {pos === 1 ? "(Inicio)" : pos === maxOrder ? "(Final)" : ""}
                </option>
              ))}
            </select>
            {errors.order && (
              <p role="alert" className="mt-1 text-[11px] text-rose-300">
                {errors.order}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="stage-minutes" className={labelClass}>
              Duración (min)
            </label>
            <input
              id="stage-minutes"
              type="number"
              min={0}
              max={2000}
              value={form.estimatedMinutes}
              onChange={(e) => handleChange("estimatedMinutes", e.target.value)}
              placeholder="Ej. 45"
              className={`${inputBase} ${errors.estimatedMinutes ? "!border-rose-400" : ""}`}
            />
            {errors.estimatedMinutes && (
              <p role="alert" className="mt-1 text-[11px] text-rose-300">
                {errors.estimatedMinutes}
              </p>
            )}
          </div>
        </div>

        {/* Icon Picker + Permanent Custom Icon Uploader */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className={`${labelClass} !mb-0`}>Icono en la ruta</span>
            <span className="text-[10.5px] text-violet-300/75">
              {STAGE_ICON_OPTIONS.length + customIcons.length} disponibles
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {STAGE_ICON_OPTIONS.map((opt) => {
              const selected = form.icon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChange("icon", opt.id)}
                  title={opt.label}
                  aria-label={`Icono ${opt.label}`}
                  aria-pressed={selected}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 px-1 text-[10px] font-medium cursor-pointer transition-all ${
                    selected
                      ? "bg-[#7C4DFF]/30 border-violet-300 text-white shadow-[0_0_16px_rgba(124,77,255,0.45)]"
                      : darkMode
                        ? "bg-[#150A3A]/75 border-violet-400/20 text-violet-200/75 hover:border-violet-300/50 hover:text-white"
                        : "bg-violet-50/80 border-violet-200 text-violet-800 hover:border-violet-400"
                  }`}
                >
                  <StageIcon name={opt.id} className="w-4 h-4" />
                  <span className="truncate max-w-full">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Saved Custom Icons Library */}
          {customIcons.length > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#A78BFA]">
                  Mis iconos guardados ({customIcons.length})
                </span>
                <span className="text-[10px] opacity-65">Guardados permanentemente</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {customIcons.map((icon) => {
                  const selected = form.icon === icon.id;
                  return (
                    <div key={icon.id} className="relative group/custom-icon">
                      <button
                        type="button"
                        onClick={() => handleChange("icon", icon.id)}
                        title={icon.label}
                        aria-label={`Icono personalizado ${icon.label}`}
                        aria-pressed={selected}
                        className={`w-full flex flex-col items-center justify-center gap-1 rounded-xl border py-2 px-1 text-[10px] font-medium cursor-pointer transition-all ${
                          selected
                            ? "bg-[#7C4DFF]/30 border-violet-300 text-white shadow-[0_0_16px_rgba(124,77,255,0.45)]"
                            : darkMode
                              ? "bg-[#150A3A]/75 border-violet-400/25 text-violet-200/80 hover:border-violet-300/60 hover:text-white"
                              : "bg-violet-50/80 border-violet-200 text-violet-800 hover:border-violet-400"
                        }`}
                      >
                        <StageIcon name={icon.id} className="w-4 h-4" />
                        <span className="truncate max-w-full">{icon.label}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteCustomIcon(icon.id, e)}
                        title={`Eliminar icono "${icon.label}"`}
                        aria-label={`Eliminar icono guardado ${icon.label}`}
                        className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-rose-600 text-white border border-rose-300/60 flex items-center justify-center opacity-0 group-hover/custom-icon:opacity-100 focus:opacity-100 transition-opacity cursor-pointer shadow"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upload New Custom Icon Box */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingIconFile(true);
            }}
            onDragLeave={() => setIsDraggingIconFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingIconFile(false);
              const file = e.dataTransfer?.files?.[0];
              if (file) handleIconFileSelected(file);
            }}
            className={`mt-3 rounded-xl border border-dashed p-3 transition-colors ${
              isDraggingIconFile
                ? "border-violet-300 bg-[#7C4DFF]/20"
                : darkMode
                  ? "border-violet-400/35 bg-[#120833]/65 hover:border-violet-300/60"
                  : "border-violet-300 bg-violet-50/60 hover:border-violet-500"
            }`}
          >
            <input
              ref={iconFileInputRef}
              type="file"
              accept="image/*,.svg"
              className="hidden"
              onChange={(e) => handleIconFileSelected(e.target.files?.[0])}
            />
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                maxLength={24}
                value={customIconLabel}
                onChange={(e) => setCustomIconLabel(e.target.value)}
                placeholder="Nombre del icono (opcional)"
                aria-label="Nombre para el nuevo icono"
                className={`flex-1 rounded-lg border px-2.5 py-1.5 text-[11.5px] focus:outline-none ${
                  darkMode
                    ? "border-violet-400/25 bg-[#190D46]/85 text-white placeholder-violet-300/45 focus:border-violet-300"
                    : "border-violet-200 bg-white text-[#1c103d] placeholder-violet-400 focus:border-violet-500"
                }`}
              />
              <button
                type="button"
                disabled={isUploadingIcon}
                onClick={() => iconFileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet-300/45 bg-[#7C4DFF]/30 hover:bg-[#7C4DFF]/45 px-3 py-1.5 text-[11.5px] font-semibold text-white cursor-pointer transition-colors disabled:opacity-50 shrink-0"
              >
                {isUploadingIcon ? (
                  <>
                    <ImagePlus className="w-3.5 h-3.5 animate-pulse" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir icono</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-1.5 text-[10.5px] opacity-70">
              Sube o arrastra cualquier SVG, PNG, JPG, WEBP o ICO. Quedará guardado permanentemente para reusarlo.
            </p>
            {iconUploadError && (
              <p role="alert" className="mt-1.5 flex items-center gap-1 text-[11px] text-rose-300">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {iconUploadError}
              </p>
            )}
            {iconUploadNotice && (
              <p role="status" className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-300">
                <Check className="w-3 h-3 shrink-0" />
                {iconUploadNotice}
              </p>
            )}
          </div>
        </div>

        {/* Status & Requirement Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={form.isActive}
            onClick={() => handleChange("isActive", !form.isActive)}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/25 bg-[#150A3A]/75 hover:border-violet-300/45"
                : "border-violet-200 bg-violet-50/70 hover:border-violet-400"
            }`}
          >
            <div>
              <div className="text-[12px] font-semibold">Visible en ruta</div>
              <div className="text-[10.5px] opacity-75">
                {form.isActive ? "Activa para aspirantes" : "Oculta (borrador)"}
              </div>
            </div>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                form.isActive ? "bg-emerald-500" : "bg-violet-950/80 border border-violet-400/30"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                  form.isActive ? "translate-x-4.5" : "translate-x-1"
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={form.isRequired}
            onClick={() => handleChange("isRequired", !form.isRequired)}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/25 bg-[#150A3A]/75 hover:border-violet-300/45"
                : "border-violet-200 bg-violet-50/70 hover:border-violet-400"
            }`}
          >
            <div>
              <div className="text-[12px] font-semibold">Obligatoria</div>
              <div className="text-[10.5px] opacity-75">
                {form.isRequired ? "Bloquea la siguiente fase" : "Etapa complementaria"}
              </div>
            </div>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                form.isRequired ? "bg-[#7C4DFF]" : "bg-violet-950/80 border border-violet-400/30"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                  form.isRequired ? "translate-x-4.5" : "translate-x-1"
                }`}
              />
            </span>
          </button>
        </div>

        {/* Collapsible Preparation & Guidance Section */}
        <div className="pt-1 border-t border-violet-400/18">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex w-full items-center justify-between py-1.5 text-left bg-transparent border-0 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-[12px] font-bold text-[#A78BFA] uppercase tracking-wider">
              <Sliders className="w-3.5 h-3.5" />
              Checklist, tip y botón de acción
            </span>
            <span className="text-[11px] text-violet-300/80">
              {showAdvanced ? "Ocultar" : "Mostrar"}
            </span>
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-3.5">
              {/* Checklist builder */}
              <div>
                <label htmlFor="stage-checklist-input" className={labelClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-violet-300" />
                    Requisitos / Checklist ({form.checklist.length}/8)
                  </span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="stage-checklist-input"
                    type="text"
                    value={newChecklistItem}
                    onChange={(e) => setNewChecklistItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddChecklistItem();
                      }
                    }}
                    placeholder="Añadir requisito y presionar Enter..."
                    className={inputBase}
                  />
                  <button
                    type="button"
                    onClick={handleAddChecklistItem}
                    disabled={!newChecklistItem.trim() || form.checklist.length >= 8}
                    aria-label="Añadir requisito"
                    className="shrink-0 inline-flex items-center justify-center rounded-xl border border-violet-400/35 bg-[#2A1968] px-3.5 text-violet-100 hover:bg-[#3A2488] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {form.checklist.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {form.checklist.map((item, idx) => (
                      <li
                        key={`${idx}-${item}`}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-[12px] ${
                          darkMode
                            ? "border-violet-400/20 bg-[#180C40]/80 text-violet-100"
                            : "border-violet-200 bg-violet-50 text-[#2c195c]"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Check className="w-3.5 h-3.5 text-[#9B7CFF] shrink-0" />
                          <span className="truncate">{item}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveChecklistItem(idx)}
                          aria-label={`Eliminar requisito ${item}`}
                          className="text-violet-300/70 hover:text-rose-300 bg-transparent border-0 p-0.5 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Response Time & Next Step (CJY-24) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="stage-response-time" className={labelClass}>
                    Tiempo estimado de respuesta
                  </label>
                  <input
                    id="stage-response-time"
                    type="text"
                    maxLength={60}
                    value={form.estimatedResponseTime}
                    onChange={(e) => handleChange("estimatedResponseTime", e.target.value)}
                    placeholder="Ej. 24 a 48 horas hábiles"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label htmlFor="stage-cta" className={labelClass}>
                    Texto del botón (CTA)
                  </label>
                  <input
                    id="stage-cta"
                    type="text"
                    maxLength={45}
                    value={form.ctaLabel}
                    onChange={(e) => handleChange("ctaLabel", e.target.value)}
                    placeholder="Ej. Comenzar etapa"
                    className={inputBase}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="stage-next-step" className={labelClass}>
                  Próximo paso destacado
                </label>
                <textarea
                  id="stage-next-step"
                  rows={2}
                  maxLength={220}
                  value={form.nextStep}
                  onChange={(e) => handleChange("nextStep", e.target.value)}
                  placeholder="Describe el próximo paso clave que se mostrará en la tarjeta destacada del aspirante..."
                  className={`${inputBase} resize-none leading-relaxed`}
                />
              </div>

              {/* Prep Title & Fox Tip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="stage-prep-title" className={labelClass}>
                    Encabezado del checklist
                  </label>
                  <input
                    id="stage-prep-title"
                    type="text"
                    maxLength={40}
                    value={form.prepTitle}
                    onChange={(e) => handleChange("prepTitle", e.target.value)}
                    placeholder="PREPÁRATE ASÍ"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label htmlFor="stage-tip" className={labelClass}>
                    Tip de Riwi Fox (opcional)
                  </label>
                  <input
                    id="stage-tip"
                    type="text"
                    maxLength={180}
                    value={form.tip}
                    onChange={(e) => handleChange("tip", e.target.value)}
                    placeholder="Consejo práctico en el modal"
                    className={inputBase}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Submit / Cancel Buttons */}
        <div className="pt-3 border-t border-violet-400/18 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-[12.5px] font-semibold cursor-pointer transition-colors ${
              darkMode
                ? "border-violet-400/30 bg-white/[0.04] text-violet-200 hover:bg-white/[0.1]"
                : "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEditing ? "Cancelar edición" : "Limpiar"}</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold text-white riwi-glow-btn cursor-pointer transition-all active:scale-[0.98]"
          >
            {isEditing ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isEditing ? "Guardar cambios" : "Crear etapa"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
