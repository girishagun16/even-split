import React from 'react';
import { History, X, Trash2, ArrowRight, RotateCcw, Clock } from 'lucide-react';
import { HistoryEntry } from '../types';
import { formatCurrency, getCurrencySymbol } from '../utils/calculator';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onRestore,
  onDeleteEntry,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Past Calculations
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Last {history.length} of 5 saved calculations
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
            {history.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Clock className="w-8 h-8 text-slate-350 dark:text-slate-650 mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  No Past Calculations
                </p>
                <p className="text-xs text-slate-400 max-w-xs mt-1">
                  When you calculate a bill, it will automatically be saved here for quick reference.
                </p>
              </div>
            ) : (
              history.map((item) => {
                const symbol = getCurrencySymbol(item.currency);
                const avgPerPerson = item.numberOfPeople > 0 ? item.totalAmount / item.numberOfPeople : 0;

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850/60 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                          {item.occasion || 'Untitled Bill'}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(item.timestamp)}</span>
                          <span>·</span>
                          <span>{item.numberOfPeople} people</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(item.totalAmount, symbol)}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          ~{formatCurrency(avgPerPerson, symbol)} / person
                        </div>
                      </div>
                    </div>

                    {/* Breakdown pill tags */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800">
                        Subtotal: {formatCurrency(item.subtotal, symbol)}
                      </span>
                      {item.taxPercent > 0 && (
                        <span className="px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800">
                          Tax {item.taxPercent}%
                        </span>
                      )}
                      {item.serviceChargePercent > 0 && (
                        <span className="px-2 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800">
                          Service {item.serviceChargePercent}%
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                        Tip {item.tipPercent}%
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-200/60 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(item.id)}
                        className="text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1 p-1"
                        title="Delete this calculation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRestore(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
                      >
                        <span>Restore Bill</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with Clear All */}
          {history.length > 0 && (
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All History</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
