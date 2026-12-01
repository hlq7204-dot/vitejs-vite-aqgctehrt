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
    <div className="fixed bottom-6 right-6 z-[110] animate-in slide-in-from-bottom-4 fade-in duration-250">
      <div
        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border ${
          isError
            ? 'vivid-card border-rose-500/40 text-rose-400'
            : 'vivid-card text-slate-100'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        )}
        <p className="font-bold text-xs sm:text-sm">{toast.message}</p>
      </div>
    </div>
  );
};
