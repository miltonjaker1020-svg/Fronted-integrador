export function normalizePath(pathname = "/") {
  if (!pathname) return "/";
  const withLeading = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (withLeading.length > 1 && withLeading.endsWith("/")) {
    return withLeading.slice(0, -1);
  }
  return withLeading;
}

export function evaluateRouteAccess({
  pathname,
  user,
  allowedRoles = ["learner", "admin"],
  loginPath = "/login",
  unauthorizedPath = "/admin/login",
}) {
  const normalized = normalizePath(pathname);

  if (!user) {
    return {
      allowed: false,
      redirectTo: loginPath,
      reason: "auth-required",
      from: normalized,
    };
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    return {
      allowed: false,
      redirectTo: unauthorizedPath,
      reason: "insufficient-role",
      from: normalized,
    };
  }

  return {
    allowed: true,
    redirectTo: null,
    reason: null,
    from: null,
  };
}

export function evaluateGuestRedirect({ user, adminOnly = false, fromPathname = null }) {
  if (!user) return null;

  const normalizedFrom = fromPathname ? normalizePath(fromPathname) : null;
  const safeFrom =
    normalizedFrom &&
    normalizedFrom.startsWith("/") &&
    normalizedFrom !== "/login" &&
    normalizedFrom !== "/admin/login"
      ? normalizedFrom
      : null;

  if (adminOnly) {
    if (user.role === "admin") {
      return safeFrom || "/admin/etapas";
    }
    // Authenticated learners may remain on /admin/login to switch to an admin account
    return null;
  }

  if (user.role === "admin") {
    return safeFrom || "/admin/etapas";
  }

  return safeFrom && !safeFrom.startsWith("/admin") ? safeFrom : "/app/inicio";
}
