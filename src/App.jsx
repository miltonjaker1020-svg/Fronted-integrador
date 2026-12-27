import React, { useState, useMemo, useEffect } from "react";
import Landing from "./views/Landing.jsx";
import Login from "./views/Login.jsx";
import AdminLogin from "./views/AdminLogin.jsx";
import Inicio from "./views/Inicio.jsx";
import MiProgreso from "./views/MiProgreso.jsx";
import Documentos from "./views/Documentos.jsx";
import AdminEtapas from "./views/AdminEtapas.jsx";
import AdminDocumentos from "./views/AdminDocumentos.jsx";
import AppShell from "./components/AppShell.jsx";
import RouteProgressModal from "./components/RouteProgressModal.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import { useLocation, useNavigate, Navigate } from "./router/Router.jsx";
import {
  RequireAuth,
  RequireAdmin,
  RedirectIfAuthenticated,
} from "./routes/RouteGuards.jsx";
import {
  DEFAULT_STAGES,
  loadStages,
  saveStages,
  loadProgressState,
  saveProgressState,
  normalizeStageOrders,
  reorderStages,
  insertStageAtOrder,
  updateStageWithOrder,
  createStageId,
  buildPhasesFromStages,
} from "./data/onboardingData.js";
import {
  useAllUploadedDocuments,
  useUploadedDocuments,
  getRequiredCompletionStats,
  markUserDocumentsInReview,
} from "./data/documentsStore.js";

const NAV_TO_PATH = {
  inicio: "/app/inicio",
  evaluaciones: "/app/evaluaciones",
  progreso: "/app/progreso",
  documentos: "/app/documentos",
  logros: "/app/logros",
  configuracion: "/app/configuracion",
  ayuda: "/app/ayuda",
  "admin-etapas": "/admin/etapas",
  "admin-documentos": "/admin/documentos",
};

const PATH_TO_NAV = {
  "/app/inicio": "inicio",
  "/app/evaluaciones": "evaluaciones",
  "/app/progreso": "progreso",
  "/app/documentos": "documentos",
  "/app/logros": "logros",
  "/app/configuracion": "configuracion",
  "/app/ayuda": "ayuda",
  "/admin/etapas": "admin-etapas",
  "/admin/documentos": "admin-documentos",
};

function PlaceholderSection({ title, description, darkMode = true, onGoProgress }) {
  return (
    <div className="pt-4 pb-8 max-w-xl">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className={`mt-2 text-sm ${darkMode ? "text-violet-200/80" : "text-[#493280]"}`}>
        {description}
      </p>
      <div className="mt-6 riwi-glass-card rounded-2xl p-6">
        <p className={`text-sm ${darkMode ? "text-violet-100/85" : "text-[#35206b]"}`}>
          Esta sección forma parte del prototipo de navegación. Puedes regresar a{" "}
          <strong>Mi progreso</strong> para interactuar con la barra y la línea de progreso.
        </p>
        <button
          type="button"
          onClick={onGoProgress}
          className="mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white riwi-glow-btn cursor-pointer"
        >
          Ir a Mi progreso →
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(true);
  const [stages, setStages] = useState(() => loadStages());
  const [completedStageIds, setCompletedStageIds] = useState(
    () => loadProgressState().completedStageIds
  );
  const [stageUpdatedAtMap, setStageUpdatedAtMap] = useState(
    () => loadProgressState().stageUpdatedAtMap
  );
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [modalPhaseId, setModalPhaseId] = useState("stage-exams");
  const [toastMsg, setToastMsg] = useState("");

  const allUploadedDocuments = useAllUploadedDocuments();
  const userDocuments = useUploadedDocuments(user?.email || "");
  const docStats = useMemo(
    () => getRequiredCompletionStats(userDocuments),
    [userDocuments]
  );
  const adminPendingDocsCount = useMemo(
    () =>
      allUploadedDocuments.filter(
        (d) => d.status === "in_review" || d.status === "uploaded"
      ).length,
    [allUploadedDocuments]
  );

  useEffect(() => {
    saveStages(stages);
  }, [stages]);

  useEffect(() => {
    saveProgressState({ completedStageIds, stageUpdatedAtMap });
  }, [completedStageIds, stageUpdatedAtMap]);

  useEffect(() => {
    setRouteModalOpen(false);
  }, [location.pathname]);

  const phases = useMemo(
    () =>
      buildPhasesFromStages(stages, completedStageIds, stageUpdatedAtMap, {
        rejectedDocs: docStats.rejectedDocs,
      }),
    [stages, completedStageIds, stageUpdatedAtMap, docStats.rejectedDocs]
  );

  const englishDone = completedStageIds.includes("stage-exams");
  const docsUploaded =
    completedStageIds.includes("stage-docs") && !docStats.hasRejected;

  const activeNav = PATH_TO_NAV[location.pathname] || "inicio";

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 3400);
  }

  function handleNavigateNav(navId) {
    setRouteModalOpen(false);
    const targetPath = NAV_TO_PATH[navId] || "/app/inicio";
    navigate(targetPath);
  }

  function handleLogout() {
    const wasAdmin = user?.role === "admin";
    setRouteModalOpen(false);
    logout();
    showToast("Sesión cerrada correctamente.");
    navigate(wasAdmin ? "/admin/login" : "/", { replace: true });
  }

  function handleOpenRouteModal(phaseId) {
    const fallbackId = phases[0]?.id || null;
    setModalPhaseId(phaseId || fallbackId);
    setRouteModalOpen(true);
  }

  function markStageCompleted(stageId) {
    setCompletedStageIds((prev) => (prev.includes(stageId) ? prev : [...prev, stageId]));
    setStageUpdatedAtMap((prev) => ({
      ...prev,
      [stageId]: new Date().toISOString(),
    }));
  }

  function handleCompleteEnglish() {
    markStageCompleted("stage-exams");
    showToast("¡Prueba de Inglés completada! Siguiente etapa desbloqueada.");
  }

  function handleUploadDocs() {
    setRouteModalOpen(false);
    navigate("/app/documentos");
  }

  function handleSubmitDocuments() {
    if (!englishDone) {
      showToast("Completa primero la Prueba de Inglés para enviar tu documentación.");
      return;
    }
    if (docStats.hasRejected) {
      showToast("Reemplaza primero los documentos rechazados antes de volver a enviar.");
      return;
    }
    if (!docStats.allUploaded) {
      showToast("Sube los 3 documentos obligatorios antes de enviarlos a validación.");
      return;
    }
    markUserDocumentsInReview(user?.email || "");
    markStageCompleted("stage-docs");
    showToast("¡Documentación enviada a validación! Fase 3: Firma de contrato desbloqueada.");
  }

  function handleAdminDocumentReviewed(updatedDoc) {
    if (updatedDoc?.status === "rejected") {
      setCompletedStageIds((prev) => prev.filter((id) => id !== "stage-docs"));
      setStageUpdatedAtMap((prev) => ({
        ...prev,
        "stage-docs": new Date().toISOString(),
      }));
    }
  }

  function handlePhaseAction(stageId) {
    const currentIndex = phases.findIndex((p) => p.id === stageId);
    const currentPhase = phases[currentIndex];
    if (!currentPhase) return;

    if (currentPhase.systemKey === "docs" || stageId === "stage-docs") {
      setRouteModalOpen(false);
      navigate("/app/documentos");
      return;
    }

    markStageCompleted(stageId);

    const nextPhase = phases[currentIndex + 1];
    if (nextPhase) {
      setModalPhaseId(nextPhase.id);
      showToast(`¡${currentPhase.name} completada! ${nextPhase.title} desbloqueada.`);
    } else {
      setRouteModalOpen(false);
      showToast(`¡${currentPhase.name} completada! Has finalizado tu ruta de ingreso en Riwi.`);
    }
  }

  // Stage Administration Handlers
  function handleCreateStage(stagePayload, targetOrder) {
    const newStage = {
      ...stagePayload,
      id: createStageId(stagePayload.name),
      systemKey: null,
    };
    setStages((prev) => insertStageAtOrder(prev, newStage, targetOrder));
    showToast(`Etapa "${newStage.name}" creada en la posición #${targetOrder}.`);
  }

  function handleUpdateStage(updatedPayload, targetOrder) {
    setStages((prev) => updateStageWithOrder(prev, updatedPayload, targetOrder));
    showToast(`Etapa "${updatedPayload.name}" actualizada correctamente.`);
  }

  function handleDeleteStage(stageId) {
    const target = stages.find((s) => s.id === stageId);
    setStages((prev) => normalizeStageOrders(prev.filter((s) => s.id !== stageId)));
    setCompletedStageIds((prev) => prev.filter((id) => id !== stageId));
    if (target) {
      showToast(`Etapa "${target.name}" eliminada.`);
    }
  }

  function handleMoveStage(fromIndex, toIndex) {
    const movedStage = stages[fromIndex];
    if (!movedStage || fromIndex === toIndex) return;
    setStages((prev) => reorderStages(prev, fromIndex, toIndex));
    showToast(`"${movedStage.name}" movida a la posición #${toIndex + 1}.`);
  }

  function handleReorderStagesList(nextOrderedStages) {
    setStages(normalizeStageOrders(nextOrderedStages));
  }

  function handleToggleStageActive(stageId) {
    const target = stages.find((s) => s.id === stageId);
    if (!target) return;
    const nextActive = !target.isActive;
    const now = new Date().toISOString();
    setStages((prev) =>
      prev.map((s) =>
        s.id === stageId ? { ...s, isActive: nextActive, updatedAt: now } : s
      )
    );
    showToast(
      nextActive
        ? `Etapa "${target.name}" activada en la ruta.`
        : `Etapa "${target.name}" ocultada de la ruta.`
    );
  }

  function handleDuplicateStage(stageId) {
    const source = stages.find((s) => s.id === stageId);
    if (!source) return;
    const copyName = `${source.name} (copia)`;
    const copy = {
      ...source,
      id: createStageId(copyName),
      name: copyName,
      systemKey: null,
      updatedAt: new Date().toISOString(),
      checklist: Array.isArray(source.checklist) ? [...source.checklist] : [],
      chips: Array.isArray(source.chips) ? source.chips.map((c) => ({ ...c })) : [],
    };
    setStages((prev) => insertStageAtOrder(prev, copy, source.order + 1));
    showToast(`Etapa duplicada como "${copyName}".`);
  }

  function handleResetStages() {
    setStages(normalizeStageOrders(DEFAULT_STAGES));
    setCompletedStageIds([]);
    setStageUpdatedAtMap({});
    showToast("Etapas restablecidas a la configuración predeterminada de Riwi.");
  }

  const tipBannerText =
    activeNav === "inicio"
      ? docStats.hasRejected
        ? "Tienes documentos rechazados por el staff. Entra a Documentos para corregirlos y volver a enviarlos."
        : "Tu inicio se actualiza automáticamente según tu avance en la ruta de ingreso en Riwi."
      : activeNav === "documentos"
        ? "Tus documentos se almacenan de forma segura en tu navegador para previsualizarlos y enviarlos a validación del staff Riwi."
        : activeNav === "admin-documentos"
          ? "Al rechazar un documento el aspirante verá la advertencia y el motivo en Mis documentos, Mi progreso e Inicio para volver a subirlo."
          : activeNav === "admin-etapas"
            ? "Los cambios en creación, edición y orden de etapas se guardan automáticamente y actualizan Mi progreso en tiempo real."
            : "Recuerda que una vez iniciada cada prueba el temporizador correrá de forma continua. ¡Prepárate antes de comenzar!";

  const documentsBadge = docStats.hasRejected
    ? `! ${docStats.rejectedDocs.length}`
    : docsUploaded
      ? "✓"
      : `${docStats.completed}/${docStats.total}`;

  function renderWithShell(content) {
    return (
      <AppShell
        activeNav={activeNav}
        onNavigate={handleNavigateNav}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onLogout={handleLogout}
        user={user}
        documentsBadge={documentsBadge}
        documentsHasAlert={docStats.hasRejected}
        adminPendingDocsCount={adminPendingDocsCount}
        tipBannerText={tipBannerText}
        modalContent={
          <RouteProgressModal
            open={routeModalOpen}
            phases={phases}
            activePhaseId={modalPhaseId}
            darkMode={darkMode}
            onSelectPhase={setModalPhaseId}
            onClose={() => setRouteModalOpen(false)}
            onPhaseAction={handlePhaseAction}
          />
        }
      >
        {content}
      </AppShell>
    );
  }

  function renderCurrentRoute() {
    const { pathname } = location;

    // Public routes
    if (pathname === "/") {
      return (
        <Landing
          onGoLogin={() => navigate("/login")}
          onGoAdminLogin={() => navigate("/admin/login")}
          onOpenInfo={showToast}
        />
      );
    }

    if (pathname === "/login") {
      return (
        <RedirectIfAuthenticated>
          <Login onBackLanding={() => navigate("/")} onOpenInfo={showToast} />
        </RedirectIfAuthenticated>
      );
    }

    if (pathname === "/admin/login") {
      return (
        <RedirectIfAuthenticated adminOnly>
          <AdminLogin onOpenInfo={showToast} />
        </RedirectIfAuthenticated>
      );
    }

    // Private Admin routes (protected by RequireAdmin guard)
    if (pathname === "/admin") {
      return (
        <RequireAdmin>
          <Navigate to="/admin/etapas" replace />
        </RequireAdmin>
      );
    }

    if (pathname === "/admin/etapas") {
      return (
        <RequireAdmin>
          {renderWithShell(
            <AdminEtapas
              stages={stages}
              darkMode={darkMode}
              onCreateStage={handleCreateStage}
              onUpdateStage={handleUpdateStage}
              onDeleteStage={handleDeleteStage}
              onMoveStage={handleMoveStage}
              onReorderStagesList={handleReorderStagesList}
              onToggleStageActive={handleToggleStageActive}
              onDuplicateStage={handleDuplicateStage}
              onResetStages={handleResetStages}
              onPreviewRoute={() => navigate("/app/progreso")}
            />
          )}
        </RequireAdmin>
      );
    }

    if (pathname === "/admin/documentos") {
      return (
        <RequireAdmin>
          {renderWithShell(
            <AdminDocumentos
              adminUser={user}
              darkMode={darkMode}
              onDocumentReviewed={handleAdminDocumentReviewed}
              onNotify={showToast}
            />
          )}
        </RequireAdmin>
      );
    }

    if (pathname.startsWith("/admin/")) {
      return (
        <RequireAdmin>
          <Navigate to="/admin/etapas" replace />
        </RequireAdmin>
      );
    }

    // Private Learner/App routes (protected by RequireAuth guard)
    if (pathname === "/app") {
      return (
        <RequireAuth>
          <Navigate to="/app/inicio" replace />
        </RequireAuth>
      );
    }

    if (pathname === "/app/inicio") {
      return (
        <RequireAuth>
          {renderWithShell(
            <Inicio
              phases={phases}
              userDocuments={userDocuments}
              rejectedDocs={docStats.rejectedDocs}
              darkMode={darkMode}
              onStartEvaluation={() => navigate("/app/progreso")}
              onGoDocuments={() => navigate("/app/documentos")}
              onPhaseAction={handlePhaseAction}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/progreso") {
      return (
        <RequireAuth>
          {renderWithShell(
            <MiProgreso
              phases={phases}
              englishDone={englishDone}
              docsUploaded={docsUploaded}
              rejectedDocs={docStats.rejectedDocs}
              darkMode={darkMode}
              routeModalOpen={routeModalOpen}
              onOpenRouteModal={handleOpenRouteModal}
              onCompleteEnglish={handleCompleteEnglish}
              onUploadDocs={handleUploadDocs}
              onPhaseAction={handlePhaseAction}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/documentos") {
      return (
        <RequireAuth>
          {renderWithShell(
            <Documentos
              user={user}
              darkMode={darkMode}
              englishDone={englishDone}
              docsSubmitted={docsUploaded}
              onSubmitDocuments={handleSubmitDocuments}
              onGoProgress={() => navigate("/app/progreso")}
              onNotify={showToast}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/evaluaciones") {
      return (
        <RequireAuth>
          {renderWithShell(
            <PlaceholderSection
              title="Mis evaluaciones"
              description="Consulta tus pruebas de Lógica e Inglés."
              darkMode={darkMode}
              onGoProgress={() => navigate("/app/progreso")}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/logros") {
      return (
        <RequireAuth>
          {renderWithShell(
            <PlaceholderSection
              title="Logros"
              description="Insignias desbloqueadas durante tu onboarding en Riwi."
              darkMode={darkMode}
              onGoProgress={() => navigate("/app/progreso")}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/configuracion") {
      return (
        <RequireAuth>
          {renderWithShell(
            <PlaceholderSection
              title="Configuración"
              description="Preferencias de cuenta y notificaciones."
              darkMode={darkMode}
              onGoProgress={() => navigate("/app/progreso")}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname === "/app/ayuda") {
      return (
        <RequireAuth>
          {renderWithShell(
            <PlaceholderSection
              title="Ayuda"
              description="Preguntas frecuentes y contacto con soporte Riwi."
              darkMode={darkMode}
              onGoProgress={() => navigate("/app/progreso")}
            />
          )}
        </RequireAuth>
      );
    }

    if (pathname.startsWith("/app/")) {
      return (
        <RequireAuth>
          <Navigate to="/app/inicio" replace />
        </RequireAuth>
      );
    }

    return <Navigate to="/" replace />;
  }

  return (
    <>
      {renderCurrentRoute()}

      {/* Toast notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md ${
            darkMode
              ? "border-violet-400/40 bg-[#1a0d42]/95 text-violet-100"
              : "border-violet-300 bg-white/95 text-[#1c103d]"
          }`}
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
