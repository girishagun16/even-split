import { useState, useEffect, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { BillForm } from './components/BillForm';
import { SplitResult } from './components/SplitResult';
import { EmptyState } from './components/EmptyState';
import { WarningAlert } from './components/WarningAlert';
import { Toast } from './components/Toast';
import { HistoryDrawer } from './components/HistoryDrawer';
import { CurrencyCode, HistoryEntry, SplitFormState } from './types';
import {
  calculateSplit,
  validateInputs,
  generateBreakdownText,
  getCurrencySymbol,
  encodeStateToHash,
  decodeHashToState,
} from './utils/calculator';

const STORAGE_KEY = 'evensplit_data_v2';
const HISTORY_KEY = 'evensplit_history_v1';
const THEME_KEY = 'evensplit_theme_v1';

const DEFAULT_STATE: SplitFormState = {
  occasion: '',
  billAmount: '',
  taxPercent: 0,
  serviceChargePercent: 0,
  tipPercent: 15,
  customTip: '',
  isCustomTip: false,
  numberOfPeople: 2,
  currency: 'USD',
  personNames: {},
  paidStatus: {},
};

export default function App() {
  // Theme state with localStorage persistence
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.warn('Could not save theme to localStorage', e);
    }
  }, [theme]);

  // Form State: seeded first from URL hash if available, then localStorage, then default
  const [formData, setFormData] = useState<SplitFormState>(() => {
    // 1. Check URL hash
    if (typeof window !== 'undefined' && window.location.hash) {
      const fromHash = decodeHashToState(window.location.hash);
      if (fromHash && (fromHash.billAmount || fromHash.occasion)) {
        return {
          ...DEFAULT_STATE,
          ...fromHash,
        };
      }
    }

    // 2. Check localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_STATE,
          ...parsed,
        };
      }
    } catch (e) {
      console.warn('Failed to load split state from localStorage', e);
    }
    return DEFAULT_STATE;
  });

  // History state: up to 5 items
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 5);
      }
    } catch (e) {
      console.warn('Failed to load history from localStorage', e);
    }
    return [];
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Sync formData to localStorage and URL hash
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (e) {
      console.warn('Failed to save state to localStorage', e);
    }

    // Update URL hash without polluting browser history stack
    try {
      const hash = encodeStateToHash(formData);
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', hash);
      }
    } catch (e) {
      console.warn('Failed to update URL hash', e);
    }
  }, [formData]);

  // Sync history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 5)));
    } catch (e) {
      console.warn('Failed to save history to localStorage', e);
    }
  }, [history]);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(
    null
  );
  const [isCopied, setIsCopied] = useState(false);
  const [isUrlCopied, setIsUrlCopied] = useState(false);

  // Ref to results section for smooth mobile scroll
  const resultRef = useRef<HTMLDivElement>(null);

  // Form submission attempt state to show errors on explicit calculate click
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // Validation
  const validation = useMemo(() => {
    return validateInputs(formData.billAmount, formData.numberOfPeople);
  }, [formData.billAmount, formData.numberOfPeople]);

  // Determine if warning should be displayed
  const shouldShowWarning = useMemo(() => {
    if (validation.isValid) return false;
    const hasTypedBill = formData.billAmount.trim() !== '';
    const billNum = parseFloat(formData.billAmount);
    const hasInvalidBill = hasTypedBill && (isNaN(billNum) || billNum <= 0);
    const hasInvalidPeople = formData.numberOfPeople <= 0;

    return hasAttemptedSubmit || hasInvalidBill || hasInvalidPeople;
  }, [validation.isValid, formData.billAmount, formData.numberOfPeople, hasAttemptedSubmit]);

  // Live calculation
  const calculation = useMemo(() => {
    if (!validation.isValid) return null;
    const billNum = parseFloat(formData.billAmount);
    const activeTipPercent = formData.isCustomTip
      ? parseFloat(formData.customTip) || 0
      : formData.tipPercent;

    return calculateSplit(
      billNum,
      formData.taxPercent,
      formData.serviceChargePercent,
      activeTipPercent,
      formData.numberOfPeople,
      formData.personNames,
      formData.paidStatus
    );
  }, [
    validation.isValid,
    formData.billAmount,
    formData.taxPercent,
    formData.serviceChargePercent,
    formData.isCustomTip,
    formData.customTip,
    formData.tipPercent,
    formData.numberOfPeople,
    formData.personNames,
    formData.paidStatus,
  ]);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((current) => (current?.text === text ? null : current));
    }, 3200);
  };

  // Add calculation to past history log (keeps up to 5 most recent)
  const saveToHistory = (calc: typeof calculation, state: SplitFormState) => {
    if (!calc) return;
    const newEntry: HistoryEntry = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: Date.now(),
      occasion: state.occasion || 'EvenSplit Bill',
      subtotal: calc.billAmount,
      taxPercent: calc.taxPercent,
      serviceChargePercent: calc.serviceChargePercent,
      tipPercent: calc.tipPercent,
      totalAmount: calc.totalAmount,
      numberOfPeople: calc.numberOfPeople,
      currency: state.currency,
      shares: calc.shares.map((s) => ({ name: s.name, share: s.share, isPaid: s.isPaid })),
      fullState: { ...state },
    };

    setHistory((prev) => {
      // Remove any identical recent timestamp within 5 seconds to avoid duplicate clicks
      const filtered = prev.filter((item) => Math.abs(item.timestamp - newEntry.timestamp) > 5000);
      return [newEntry, ...filtered].slice(0, 5);
    });
  };

  // Actions
  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.history.replaceState(null, '', window.location.pathname);
    } catch (e) {
      console.warn('Failed to remove localStorage or clear hash', e);
    }
    setFormData(DEFAULT_STATE);
    setHasAttemptedSubmit(false);
    showToast('All fields, error states, and local storage reset', 'info');
  };

  const handleCalculateManual = () => {
    setHasAttemptedSubmit(true);
    if (!validation.isValid) {
      showToast('Please fix the errors shown above to calculate split', 'info');
      return;
    }

    if (calculation) {
      saveToHistory(calculation, formData);
    }

    showToast('Split calculated & saved to history', 'success');

    if (window.innerWidth < 1024 && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyBreakdown = async () => {
    if (!calculation) return;
    const symbol = getCurrencySymbol(formData.currency);
    const text = generateBreakdownText(calculation, formData.occasion, symbol);

    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      showToast('Itemized receipt copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy to clipboard', err);
      showToast('Could not access clipboard directly', 'info');
    }
  };

  const handleShareUrl = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setIsUrlCopied(true);
      showToast('Shareable link copied! Anyone opening it will see this bill pre-calculated.');
      setTimeout(() => setIsUrlCopied(false), 2200);
    } catch (err) {
      console.warn('Failed to copy share link', err);
      showToast('Could not copy link directly', 'info');
    }
  };

  const handleQuickFill = () => {
    const sampleState: SplitFormState = {
      occasion: 'Team Sushi & Tapas',
      billAmount: '124.50',
      taxPercent: 8.875,
      serviceChargePercent: 5,
      tipPercent: 18,
      customTip: '',
      isCustomTip: false,
      numberOfPeople: 4,
      currency: formData.currency,
      personNames: { 1: 'Jordan', 2: 'Taylor', 3: 'Morgan', 4: 'Alex' },
      paidStatus: { 1: true, 2: true },
    };
    setFormData(sampleState);
    showToast('Loaded sample bill with tax, service & custom names');
  };

  const handleUpdatePersonName = (id: number, name: string) => {
    setFormData((prev) => ({
      ...prev,
      personNames: {
        ...prev.personNames,
        [id]: name,
      },
    }));
  };

  const handleTogglePaid = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      paidStatus: {
        ...prev.paidStatus,
        [id]: !prev.paidStatus[id],
      },
    }));
  };

  const handleSetAllPaid = (paid: boolean) => {
    setFormData((prev) => {
      const nextPaid: Record<number, boolean> = {};
      for (let i = 1; i <= prev.numberOfPeople; i++) {
        nextPaid[i] = paid;
      }
      return {
        ...prev,
        paidStatus: nextPaid,
      };
    });
    showToast(paid ? 'All members marked as paid' : 'All members set to unpaid', 'info');
  };

  // History drawer handlers
  const handleRestoreFromHistory = (entry: HistoryEntry) => {
    setFormData({
      ...DEFAULT_STATE,
      ...entry.fullState,
    });
    setIsHistoryOpen(false);
    showToast(`Restored "${entry.occasion}" from history`);
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed calculation from history', 'info');
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.warn('Failed to clear history from localStorage', e);
    }
    setIsHistoryOpen(false);
    showToast('Past calculations cleared', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currency={formData.currency}
        onChangeCurrency={(curr) => setFormData((p) => ({ ...p, currency: curr }))}
        historyCount={history.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Intro Banner */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Fair-Share Bill Splitter
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Zero penny disparity · Itemized tax & service · Live URL sharing · Local history
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            <span>Autosaved locally</span>
            <span>·</span>
            <span>URL synced</span>
          </div>
        </div>

        {/* Validation Warning Alert */}
        {shouldShowWarning && <WarningAlert errors={validation.errors} />}

        {/* 2-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form Controls */}
          <div className="lg:col-span-5 space-y-6">
            <BillForm
              occasion={formData.occasion}
              onChangeOccasion={(occasion) => setFormData((p) => ({ ...p, occasion }))}
              billAmount={formData.billAmount}
              onChangeBillAmount={(billAmount) => setFormData((p) => ({ ...p, billAmount }))}
              taxPercent={formData.taxPercent}
              onChangeTaxPercent={(taxPercent) => setFormData((p) => ({ ...p, taxPercent }))}
              serviceChargePercent={formData.serviceChargePercent}
              onChangeServiceChargePercent={(serviceChargePercent) =>
                setFormData((p) => ({ ...p, serviceChargePercent }))
              }
              tipPercent={formData.tipPercent}
              onChangeTipPercent={(tipPercent) => setFormData((p) => ({ ...p, tipPercent }))}
              customTip={formData.customTip}
              onChangeCustomTip={(customTip) => setFormData((p) => ({ ...p, customTip }))}
              isCustomTip={formData.isCustomTip}
              onSetIsCustomTip={(isCustomTip) => setFormData((p) => ({ ...p, isCustomTip }))}
              numberOfPeople={formData.numberOfPeople}
              onChangeNumberOfPeople={(numberOfPeople) =>
                setFormData((p) => ({ ...p, numberOfPeople }))
              }
              currency={formData.currency}
              personNames={formData.personNames}
              onChangePersonName={handleUpdatePersonName}
              onCalculate={handleCalculateManual}
              onReset={handleReset}
              hasErrors={!validation.isValid}
            />
          </div>

          {/* Right Column: Split Breakdown or Empty State */}
          <div ref={resultRef} className="lg:col-span-7">
            {calculation && validation.isValid ? (
              <SplitResult
                calculation={calculation}
                occasion={formData.occasion}
                currency={formData.currency}
                onCopyBreakdown={handleCopyBreakdown}
                isCopied={isCopied}
                onShareUrl={handleShareUrl}
                isUrlCopied={isUrlCopied}
                onUpdatePersonName={handleUpdatePersonName}
                onTogglePaid={handleTogglePaid}
                onSetAllPaid={handleSetAllPaid}
              />
            ) : (
              <EmptyState onQuickFill={handleQuickFill} />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-5 text-center text-xs text-slate-400 dark:text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>EvenSplit · Precise zero-disparity bill calculator</span>
          <span className="font-mono text-[11px]">Rounding cents distributed fairly</span>
        </div>
      </footer>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onRestore={handleRestoreFromHistory}
        onDeleteEntry={handleDeleteHistoryEntry}
        onClearHistory={handleClearHistory}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <Toast
          message={toastMessage.text}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
