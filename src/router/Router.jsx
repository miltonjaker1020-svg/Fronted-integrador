import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { normalizePath } from "../routes/guardLogic.js";

export { normalizePath };

function readBrowserLocation() {
  if (typeof window === "undefined") {
    return { pathname: "/", search: "", state: null };
  }
  return {
    pathname: normalizePath(window.location.pathname),
    search: window.location.search || "",
    state: window.history.state ?? null,
  };
}

const RouterContext = createContext(null);

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(readBrowserLocation);

  useEffect(() => {
    function handlePopState() {
      setLocation(readBrowserLocation());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    const { replace = false, state = null } = options;
    const [rawPath, rawSearch] = String(to || "/").split("?");
    const pathname = normalizePath(rawPath);
    const search = rawSearch ? `?${rawSearch}` : "";
    const url = `${pathname}${search}`;

    if (typeof window !== "undefined") {
      if (replace) {
        window.history.replaceState(state, "", url);
      } else {
        window.history.pushState(state, "", url);
      }
    }

    setLocation({ pathname, search, state });
  }, []);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useLocation() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useLocation must be used within a RouterProvider");
  }
  return ctx.location;
}

export function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error("useNavigate must be used within a RouterProvider");
  }
  return ctx.navigate;
}

export function Link({ to, replace = false, state = null, onClick, children, ...rest }) {
  const navigate = useNavigate();

  function handleClick(e) {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    navigate(to, { replace, state });
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function Navigate({ to, replace = true, state = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const targetPath = normalizePath(String(to || "/").split("?")[0]);

  useEffect(() => {
    if (location.pathname !== targetPath) {
      navigate(to, { replace, state });
    }
  }, [to, replace, navigate, location.pathname, targetPath]);

  return null;
}
