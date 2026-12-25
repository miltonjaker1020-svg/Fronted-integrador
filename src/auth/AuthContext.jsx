import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import {
  ADMIN_DEMO_CREDENTIALS,
  validateAdminCredentials,
  validateLearnerCredentials,
  getInitials,
} from "./authLogic.js";

export { ADMIN_DEMO_CREDENTIALS, validateAdminCredentials, validateLearnerCredentials };

export const AUTH_STORAGE_KEY = "riwi_auth_session_v1";

function parseSession(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.email === "string" &&
      (parsed.role === "admin" || parsed.role === "learner")
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadStoredSession() {
  if (typeof window === "undefined") return null;
  try {
    const fromLocal = parseSession(window.localStorage.getItem(AUTH_STORAGE_KEY));
    if (fromLocal) return fromLocal;
    return parseSession(window.sessionStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveStoredSession(user, rememberMe = true) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    const target = rememberMe ? window.localStorage : window.sessionStorage;
    target.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadStoredSession());

  const loginAdmin = useCallback(({ email, password, rememberMe = true }) => {
    const result = validateAdminCredentials(email, password);
    if (!result.ok) {
      return result;
    }
    saveStoredSession(result.user, rememberMe);
    setUser(result.user);
    return result;
  }, []);

  const loginLearner = useCallback(({ email, password, provider = null }) => {
    if (provider) {
      const oauthUser = {
        email: "ejemplo@riwi.io",
        name: "Milton",
        initials: "M",
        role: "learner",
        provider,
        loginAt: new Date().toISOString(),
      };
      saveStoredSession(oauthUser, true);
      setUser(oauthUser);
      return { ok: true, user: oauthUser };
    }

    const result = validateLearnerCredentials(email, password);
    if (!result.ok) {
      return result;
    }
    saveStoredSession(result.user, true);
    setUser(result.user);
    return result;
  }, []);

  const loginLearnerByDocument = useCallback(
    ({ documentType, documentNumber, displayName, email }) => {
      const learnerUser = {
        email: email || `aspirante.${String(documentNumber).slice(-4)}@riwi.io`,
        name: displayName || `Aspirante ${String(documentNumber).slice(-4)}`,
        initials: getInitials(displayName || email || "A"),
        role: "learner",
        documentType,
        documentNumber,
        loginAt: new Date().toISOString(),
      };
      saveStoredSession(learnerUser, true);
      setUser(learnerUser);
      return { ok: true, user: learnerUser };
    },
    []
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      isLearner: user?.role === "learner",
      loginAdmin,
      loginLearner,
      loginLearnerByDocument,
      logout,
    }),
    [user, loginAdmin, loginLearner, loginLearnerByDocument, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
