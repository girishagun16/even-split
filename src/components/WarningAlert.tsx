import React from 'react';
import { AlertCircle } from 'lucide-react';

interface WarningAlertProps {
  errors: {
    bill?: string;
    people?: string;
  };
}

export const WarningAlert: React.FC<WarningAlertProps> = ({ errors }) => {
  const errorMessages = Object.values(errors).filter(Boolean);

  if (errorMessages.length === 0) return null;

  return (
    <div
      role="alert"
      className="p-4 rounded-xl border border-amber-200 dark:border-amber-850 bg-amber-50/90 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 transition-all duration-200 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            Please adjust your input to calculate split:
          </p>
          <ul className="list-disc list-inside text-xs text-amber-800/90 dark:text-amber-300 space-y-0.5">
            {errorMessages.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
