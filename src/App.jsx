import React, { useState, useMemo, useEffect } from "react";
import Landing from "./views/Landing.jsx";
import Login from "./views/Login.jsx";
import AdminLogin from "./views/AdminLogin.jsx";
import Inicio from "./views/Inicio.jsx";
import MiProgreso from "./views/MiProgreso.jsx";
import Documentos from "./views/Documentos.jsx";
import AdminEtapas from "./views/AdminEtapas.jsx";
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
};

function PlaceholderSection({ title, description, onGoProgress }) {
  return (
    <div className="pt-4 pb-8 max-w-xl">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-violet-200/80">{description}</p>
      <div className="mt-6 riwi-glass-card rounded-2xl p-6 text-white">
        <p className="text-sm text-violet-100/85">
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

  const userDocuments = useUploadedDocuments(user?.email || "");
  const docStats = useMemo(
    () => getRequiredCompletionStats(userDocuments),
    [userDocuments]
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
    () => buildPhasesFromStages(stages, completedStageIds, stageUpdatedAtMap),
    [stages, completedStageIds, stageUpdatedAtMap]
  );

  const englishDone = completedStageIds.includes("stage-exams");
  const docsUploaded = completedStageIds.includes("stage-docs");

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
    if (!docStats.allUploaded) {
      showToast("Sube los 3 documentos obligatorios antes de enviarlos a validación.");
      return;
    }
    markUserDocumentsInReview(user?.email || "");
    markStageCompleted("stage-docs");
    showToast("¡Documentación enviada a validación! Fase 3: Firma de contrato desbloqueada.");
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
      ? "Puedes volver a ver tus resultados después y seguir mejorando con nuevas evaluaciones."
      : activeNav === "documentos"
        ? "Tus documentos se almacenan de forma segura en tu navegador para previsualizarlos y enviarlos a validación del staff Riwi."
        : activeNav === "admin-etapas"
          ? "Los cambios en creación, edición y orden de etapas se guardan automáticamente y actualizan Mi progreso en tiempo real."
          : "Recuerda que una vez iniciada cada prueba el temporizador correrá de forma continua. ¡Prepárate antes de comenzar!";

  const documentsBadge = docsUploaded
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
        tipBannerText={tipBannerText}
        modalContent={
          <RouteProgressModal
            open={routeModalOpen}
            phases={phases}
            activePhaseId={modalPhaseId}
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
          {renderWithShell(<Inicio onStartEvaluation={() => navigate("/app/progreso")} />)}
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
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-violet-400/40 bg-[#1a0d42]/95 px-4 py-3 text-xs font-medium text-violet-100 shadow-2xl backdrop-blur-md"
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
