import React from 'react';
import { ReceiptText, Sparkles, Scale, CheckCircle2 } from 'lucide-react';

interface EmptyStateProps {
  onQuickFill?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onQuickFill }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm min-h-[360px]">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 shadow-sm">
        <ReceiptText className="w-7 h-7" />
      </div>

      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mb-2">
        Settlement Breakdown Ready
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
        Enter your total bill and number of people sharing to calculate an exact, penny-perfect split with zero disparity.
      </p>

      {/* Highlights / Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md text-left mb-6">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200/70 dark:border-slate-800 flex items-start gap-2.5">
          <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold text-slate-850 dark:text-slate-200">
              Fair Cent Distribution
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Rounding pennies are allocated evenly across members.
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200/70 dark:border-slate-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-semibold text-slate-850 dark:text-slate-200">
              Zero Penny Disparity
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Individual shares sum up to the exact bill amount.
            </div>
          </div>
        </div>
      </div>

      {onQuickFill && (
        <button
          type="button"
          onClick={onQuickFill}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Try with sample bill ($84.50 among 3 people)</span>
        </button>
      )}
    </div>
  );
};
