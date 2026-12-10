"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Below 768px: a menu button that opens the sidebar as a slide-in panel.
 * Uses <dialog> so focus is trapped, Escape closes it, and the page
 * behind is inert. Closes on backdrop click, link click and navigation.
 */
export function MobileDrawer({
  openLabel,
  closeLabel,
  title,
  children,
}: {
  openLabel: string;
  closeLabel: string;
  title: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={openLabel}
        aria-haspopup="dialog"
        className="flex min-h-11 min-w-11 items-center justify-center text-primary md:hidden"
      >
        <Menu aria-hidden className="size-6" />
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) dialog.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-paper p-0 text-ink backdrop:bg-ink/50 md:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex justify-end border-b border-rule px-2 py-1">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={closeLabel}
              className="flex min-h-11 min-w-11 items-center justify-center text-primary"
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <div className="min-h-0 flex-1">{children}</div>
        </div>
      </dialog>
    </>
  );
}
