import React, { useState } from 'react';
import {
  Copy,
  Check,
  ShieldCheck,
  Share2,
  CheckSquare,
  Square,
  Edit2,
  Users,
} from 'lucide-react';
import { CurrencyCode, SplitCalculation } from '../types';
import { formatCurrency, getCurrencySymbol } from '../utils/calculator';

interface SplitResultProps {
  calculation: SplitCalculation;
  occasion: string;
  currency: CurrencyCode;
  onCopyBreakdown: () => void;
  isCopied: boolean;
  onShareUrl: () => void;
  isUrlCopied: boolean;
  onUpdatePersonName: (id: number, name: string) => void;
  onTogglePaid: (id: number) => void;
  onSetAllPaid: (paid: boolean) => void;
}

export const SplitResult: React.FC<SplitResultProps> = ({
  calculation,
  occasion,
  currency,
  onCopyBreakdown,
  isCopied,
  onShareUrl,
  isUrlCopied,
  onUpdatePersonName,
  onTogglePaid,
  onSetAllPaid,
}) => {
  const currencySymbol = getCurrencySymbol(currency);
  const [editingPersonId, setEditingPersonId] = useState<number | null>(null);
  const [editingNameValue, setEditingNameValue] = useState<string>('');

  const paidCount = calculation.shares.filter((s) => s.isPaid).length;
  const isAllPaid = paidCount === calculation.numberOfPeople && calculation.numberOfPeople > 0;
  const paidPercent = calculation.numberOfPeople > 0
    ? Math.round((paidCount / calculation.numberOfPeople) * 100)
    : 0;

  const handleStartEdit = (id: number, currentName: string) => {
    setEditingPersonId(id);
    setEditingNameValue(currentName);
  };

  const handleSaveEdit = (id: number) => {
    onUpdatePersonName(id, editingNameValue.trim());
    setEditingPersonId(null);
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* Grand Total Summary Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm border border-slate-800 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {occasion ? `Occasion · ${occasion}` : 'Grand Total Settlement'}
              </div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-mono tabular-nums mt-0.5">
                {formatCurrency(calculation.totalAmount, currencySymbol)}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* URL State Sharing Button */}
              <button
                type="button"
                onClick={onShareUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 transition-all cursor-pointer active:scale-95"
                title="Copy shareable link with bill pre-filled"
              >
                {isUrlCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-indigo-400" />}
                <span>{isUrlCopied ? 'Link Copied' : 'Share Link'}</span>
              </button>

              {/* Copy Receipt Button */}
              <button
                type="button"
                onClick={onCopyBreakdown}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all duration-150 active:scale-95 cursor-pointer"
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'Receipt Copied' : 'Copy Breakdown'}</span>
              </button>
            </div>
          </div>

          {/* Itemized Grid (Subtotal, Tax, Service Charge, Tip) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                Subtotal
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-slate-100">
                {formatCurrency(calculation.billAmount, currencySymbol)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                Tax ({calculation.taxPercent}%)
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-slate-100">
                {formatCurrency(calculation.taxAmount, currencySymbol)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                Service ({calculation.serviceChargePercent}%)
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-slate-100">
                {formatCurrency(calculation.serviceChargeAmount, currencySymbol)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800">
              <span className="text-[11px] font-medium text-slate-400 block mb-0.5">
                Tip ({calculation.tipPercent}%)
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-indigo-300">
                {formatCurrency(calculation.tipAmount, currencySymbol)}
              </span>
            </div>
          </div>

          {/* Zero Penny Disparity Guarantee */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800/90 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-white font-medium">Zero-Penny Guarantee:</strong> Individual shares equal {formatCurrency(calculation.totalAmount, currencySymbol)} exact.
              </span>
            </div>
            {calculation.remainderCents > 0 && (
              <span className="text-[11px] text-indigo-300 font-mono hidden sm:inline">
                +{calculation.remainderCents}¢ distributed
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Individual Shares List & Payment Tracker */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm transition-colors space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Individual Breakdown & Settlement
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Interactive "Mark as Paid" checkboxes to track settlements
            </p>
          </div>

          {/* Payment Tracker Controls */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onSetAllPaid(!isAllPaid)}
              className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
            >
              {isAllPaid ? 'Reset All to Unpaid' : 'Mark All as Paid'}
            </button>
          </div>
        </div>

        {/* Payment Progress Bar */}
        <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-600 dark:text-slate-300">
              Payment Status: <strong className="text-slate-900 dark:text-white">{paidCount} of {calculation.numberOfPeople} paid</strong> ({paidPercent}%)
            </span>
            {isAllPaid ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                ✓ Fully Settled
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">
                {calculation.numberOfPeople - paidCount} pending
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
        </div>

        {/* Member cards */}
        <div className="space-y-2.5">
          {calculation.shares.map((person) => {
            const isEditing = editingPersonId === person.id;

            return (
              <div
                key={person.id}
                className={`p-3.5 sm:p-4 rounded-xl border transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  person.isPaid
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40'
                    : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-750 shadow-xs'
                }`}
              >
                {/* Left: Checkbox + Name and itemization */}
                <div className="flex items-center gap-3">
                  {/* Interactive Mark as Paid Checkbox */}
                  <button
                    type="button"
                    onClick={() => onTogglePaid(person.id)}
                    aria-label={`Mark ${person.name} as ${person.isPaid ? 'unpaid' : 'paid'}`}
                    className={`w-6 h-6 rounded-md flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                      person.isPaid
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 text-transparent bg-slate-50 dark:bg-slate-800'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <div>
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingNameValue}
                          onChange={(e) => setEditingNameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit(person.id);
                            if (e.key === 'Escape') setEditingPersonId(null);
                          }}
                          autoFocus
                          maxLength={35}
                          className="h-7 px-2 text-xs font-semibold rounded bg-slate-100 dark:bg-slate-800 border border-indigo-500 text-slate-900 dark:text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(person.id)}
                          className="px-2 h-7 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(person.id, person.name)}
                          className="text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 group cursor-pointer text-left"
                          title="Click to rename"
                        >
                          <span className={person.isPaid ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                            {person.name}
                          </span>
                          <Edit2 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>

                        {person.hasExtraPenny && (
                          <span
                            title="1 extra cent allocated so sum equals exact total"
                            className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/80"
                          >
                            +$0.01 rounded
                          </span>
                        )}

                        {person.isPaid && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            PAID
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
                      <span>Item: {formatCurrency(person.baseShare, currencySymbol)}</span>
                      {person.taxShare > 0 && <span>· Tax: {formatCurrency(person.taxShare, currencySymbol)}</span>}
                      {person.serviceShare > 0 && <span>· Svc: {formatCurrency(person.serviceShare, currencySymbol)}</span>}
                      <span>· Tip: {formatCurrency(person.tipShare, currencySymbol)}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Exact share amount + paid toggle button */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pl-9 sm:pl-0">
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(person.share, currencySymbol)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePaid(person.id)}
                    className={`text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium inline-flex items-center gap-1 ${
                      person.isPaid
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {person.isPaid ? (
                      <>
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Paid</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-3.5 h-3.5 text-slate-400" />
                        <span>Mark Paid</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Helper Bar */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <span>Exact settlement: {calculation.numberOfPeople} people totaling {formatCurrency(calculation.totalAmount, currencySymbol)}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onShareUrl}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
            >
              Share link with friends
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={onCopyBreakdown}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
            >
              Copy text receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
