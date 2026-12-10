"use client";

import { useEffect, useState } from "react";

export default function PwaUpdate({ version }: { version: string }) {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let timer: number | undefined;

    const checkVersion = async () => {
      try {
        const response = await fetch("/api/app-version", {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!disposed && data.version && data.version !== version) {
          setUpdateAvailable(true);
        }
      } catch {
        // Keep the current app usable while offline.
      }
    };

    const updateServiceWorker = async () => {
      try {
        registration = await navigator.serviceWorker.register("/sw.js", {
          updateViaCache: "none",
        });
        await registration.update();
      } catch {
        // Registration/update can fail temporarily while offline.
      }
    };

    const checkOnReturn = () => {
      if (document.visibilityState === "visible") {
        void checkVersion();
        void updateServiceWorker();
      }
    };

    const onControllerChange = () => setUpdateAvailable(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
      void updateServiceWorker();
    }

    void checkVersion();
    timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void checkVersion();
    }, 60_000);

    window.addEventListener("focus", checkOnReturn);
    window.addEventListener("online", checkOnReturn);
    document.addEventListener("visibilitychange", checkOnReturn);

    return () => {
      disposed = true;
      if (timer) window.clearInterval(timer);
      window.removeEventListener("focus", checkOnReturn);
      window.removeEventListener("online", checkOnReturn);
      document.removeEventListener("visibilitychange", checkOnReturn);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      }
    };
  }, [version]);

  if (!updateAvailable) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        zIndex: 99999,
        left: 12,
        right: 12,
        bottom: "calc(16px + env(safe-area-inset-bottom))",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "12px 14px",
        borderRadius: 14,
        background: "#25232a",
        color: "#fff",
        boxShadow: "0 8px 28px rgba(0,0,0,.24)",
        fontSize: 14,
      }}
    >
      <span>Hay una nueva versión de DF Store PY.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{
          flexShrink: 0,
          border: 0,
          borderRadius: 9,
          padding: "9px 12px",
          background: "#98234d",
          color: "#fff",
          fontWeight: 700,
        }}
      >
        Actualizar
      </button>
    </div>
  );
}
