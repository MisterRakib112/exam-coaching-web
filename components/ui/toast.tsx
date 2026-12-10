"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";

interface Toast {
  id: number;
  message: string;
}

const ToastContext = createContext<((message: string) => void) | null>(null);

/**
 * Short messages ("Saved", "Question added") that disappear after 3 s.
 * Announced politely to screen readers. Sits above the student tab bar.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);

  const show = useCallback((message: string) => {
    const id = ++next.current;
    setToasts((list) => [...list.slice(-2), { id, message }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3000);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => (
          <p key={t.id} className="bg-ink px-4 py-2 text-sm text-white shadow-lg">
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext>
  );
}

/** `const toast = useToast(); toast("Saved")` */
export function useToast() {
  const show = use(ToastContext);
  if (!show) throw new Error("useToast must be used inside <ToastProvider>");
  return show;
}
