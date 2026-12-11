"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
};

/**
 * Registers the service worker (offline page) and shows a banner while the
 * device has no internet, saying what still works.
 */
export function OfflineSupport({ title, message }: { title: string; message: string }) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // No offline page then; the app still works online.
      });
    }
  }, []);

  if (online) return null;
  return (
    <div role="status" className="sticky top-0 z-30 flex items-start gap-2 bg-ink px-4 py-2 text-sm text-white">
      <WifiOff aria-hidden className="mt-0.5 size-4 shrink-0" />
      <p>
        <strong className="font-semibold">{title}</strong> {message}
      </p>
    </div>
  );
}
