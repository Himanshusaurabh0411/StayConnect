"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

interface ToastMessage {
  id: string;
  message: string;
  type?: "success" | "info" | "error";
}

interface ToastContextType {
  showToast: (message: string, type?: "success" | "info" | "error") => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

// Standalone global trigger so it can be called from anywhere without prop drilling
let globalToastTrigger: ((message: string, type?: "success" | "info" | "error") => void) | null = null;

export function triggerToast(message: string, type: "success" | "info" | "error" = "success") {
  if (globalToastTrigger) {
    globalToastTrigger(message, type);
  }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = React.useState<ToastMessage | null>(null);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  const showToast = React.useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const id = Math.random().toString();
      setToast({ id, message, type });
      timerRef.current = setTimeout(() => {
        setToast(null);
      }, 3000);
    },
    []
  );

  React.useEffect(() => {
    globalToastTrigger = showToast;
    return () => {
      globalToastTrigger = null;
    };
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 backdrop-blur-md text-white px-4 py-3 rounded-full text-sm font-medium shadow-2xl border border-slate-700/80 animate-in fade-in slide-in-from-bottom-4 duration-200 flex items-center gap-2.5 max-w-[90vw] pointer-events-none"
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          ) : toast.type === "info" ? (
            <Info className="h-4 w-4 text-sky-400 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    return {
      showToast: triggerToast,
    };
  }
  return context;
}
