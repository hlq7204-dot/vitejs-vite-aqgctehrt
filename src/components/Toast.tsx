import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastData {
  message: string;
  type?: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastData | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 sm:right-6 z-[150] max-w-[calc(100vw-32px)] animate-in slide-in-from-bottom-4 fade-in duration-200">
      <div
        className="app-menu app-card-sheen flex items-center gap-3 pl-3 pr-4 py-2.5 rounded-2xl"
        style={
          isError
            ? { borderColor: 'rgba(var(--rate-again-rgb), 0.38)' }
            : undefined
        }
      >
        <span
          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
            isError
              ? 'bg-rose-500/15 text-rose-400'
              : 'bg-emerald-500/15 text-emerald-400'
          }`}
        >
          {isError ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
        </span>
        <p className={`text-[13px] font-semibold leading-snug ${isError ? 'text-rose-400' : 't-main'}`}>
          {toast.message}
        </p>
      </div>
    </div>
  );
};
