"use client";

import {useSyncExternalStore} from "react";

type ToastState = { id: number; message: string; undo?: () => void } | null;
let toastState: ToastState = null;
const toastListeners = new Set<() => void>();
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(message: string, undo?: () => void) {
  toastState = { id: Date.now(), message, undo };
  toastListeners.forEach((l) => l());
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastState = null;
    toastListeners.forEach((l) => l());
  }, 5000);
}

export function Toaster() {
  const state = useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toastState,
    () => null,
  );
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex justify-center px-4 print:hidden">
      {state ? (
        <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-foreground py-2 pl-5 pr-2 text-sm text-background shadow-xl">
          <span>{state.message}</span>
          {state.undo ? (
            <button
              type="button"
              onClick={() => {
                state.undo?.();
                toastState = null;
                toastListeners.forEach((l) => l());
              }}
              className="rounded-full px-3 py-1.5 font-semibold text-[#f3d9a8] hover:bg-white/10"
            >
              Annuler
            </button>
          ) : (
            <span className="w-2" />
          )}
        </div>
      ) : null}
    </div>
  );
}
