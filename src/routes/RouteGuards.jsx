import React from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { Navigate, useLocation } from "../router/Router.jsx";
import { evaluateRouteAccess, evaluateGuestRedirect } from "./guardLogic.js";

export { evaluateRouteAccess, evaluateGuestRedirect };

export function RequireAuth({
  children,
  allowedRoles = ["learner", "admin"],
  redirectTo = "/login",
  unauthorizedRedirectTo = "/admin/login",
}) {
  const { user } = useAuth();
  const location = useLocation();

  const decision = evaluateRouteAccess({
    pathname: location.pathname,
    user,
    allowedRoles,
    loginPath: redirectTo,
    unauthorizedPath: unauthorizedRedirectTo,
  });

  if (!decision.allowed) {
    return (
      <Navigate
        to={decision.redirectTo}
        replace
        state={{
          from: decision.from,
          reason: decision.reason,
        }}
      />
    );
  }

  return children;
}

export function RequireAdmin({ children }) {
  return (
    <RequireAuth
      allowedRoles={["admin"]}
      redirectTo="/admin/login"
      unauthorizedRedirectTo="/admin/login"
    >
      {children}
    </RequireAuth>
  );
}

export function RedirectIfAuthenticated({ children, adminOnly = false }) {
  const { user } = useAuth();
  const location = useLocation();

  const redirectTarget = evaluateGuestRedirect({
    user,
    adminOnly,
    fromPathname: location.state?.from || null,
  });

  if (redirectTarget) {
    return <Navigate to={redirectTarget} replace />;
  }

  return children;
}
