import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function Toasts() {
  const { toasts } = useApp();

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md pointer-events-none">
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        const isWarning = t.type === 'warning';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all transform animate-in slide-in-from-bottom-5 duration-200 ${
              isSuccess
                ? 'bg-emerald-900 text-white border-emerald-700'
                : isError
                ? 'bg-rose-900 text-white border-rose-700'
                : isWarning
                ? 'bg-amber-900 text-white border-amber-700'
                : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            {isSuccess && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
            {isError && <AlertCircle size={18} className="text-rose-400 shrink-0" />}
            {isWarning && <AlertCircle size={18} className="text-amber-400 shrink-0" />}
            {!isSuccess && !isError && !isWarning && <Info size={18} className="text-blue-400 shrink-0" />}
            <span className="flex-1 text-xs leading-relaxed">{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
}
