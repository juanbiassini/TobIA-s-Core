"use client";

import { useEffect } from "react";

const REFRESH_KEY = "tc_session_refresh_ts";
const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const isAuthFormRoute = () =>
      ["/login", "/register", "/verify-email", "/forgot-password", "/reset-password"].includes(
        window.location.pathname,
      );

    const refreshSessionCookie = () => {
      if (isAuthFormRoute()) return;
      try {
        const now = Date.now();
        const last = Number(window.sessionStorage.getItem(REFRESH_KEY) || "0");
        if (now - last < REFRESH_INTERVAL_MS) return;
        window.sessionStorage.setItem(REFRESH_KEY, String(now));
      } catch {
        // Ignore storage errors in restricted webviews
      }
      fetch("/api/auth/get-session", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      }).catch(() => undefined);
    };

    const timer = window.setTimeout(refreshSessionCookie, 2500);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshSessionCookie();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
