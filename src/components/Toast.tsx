import React from 'react';
import { Check, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success', onClose }) => {
  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl shadow-lg border border-slate-700 dark:border-slate-200 text-xs font-medium animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      {type === 'success' ? (
        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 dark:text-emerald-600 flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" />
        </div>
      ) : (
        <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 dark:text-indigo-600 flex items-center justify-center shrink-0">
          <Info className="w-3.5 h-3.5" />
        </div>
      )}

      <span>{message}</span>

      <button
        type="button"
        onClick={onClose}
        className="ml-2 text-slate-400 hover:text-white dark:hover:text-slate-900 transition-colors cursor-pointer"
        aria-label="Close notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
