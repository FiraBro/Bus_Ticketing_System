import React from 'react';
import { useApp } from '../../context/AppContext';
import { Check, X, Info } from 'lucide-react';

export function Toasts() {
  const { toasts } = useApp();
  const colors = { success: 'bg-emerald-600', error: 'bg-red-600', warning: 'bg-amber-500', default: 'bg-gray-900' };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`${colors[t.type] || colors.default} text-white px-4 py-3 rounded-xl text-sm font-medium max-w-xs flex items-center gap-2 shadow-xl`} style={{ animation: 'slideUp 0.2s ease' }}>
          {t.type === 'success' ? <Check size={15} /> : t.type === 'error' ? <X size={15} /> : <Info size={15} />}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
