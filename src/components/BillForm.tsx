import React, { useState } from 'react';
import {
  Minus,
  Plus,
  RotateCcw,
  Calculator,
  Users,
  Tag,
  Percent,
  Receipt,
  ChevronDown,
  ChevronUp,
  UserCheck,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { getCurrencySymbol, TIP_PRESETS } from '../utils/calculator';

interface BillFormProps {
  occasion: string;
  onChangeOccasion: (val: string) => void;
  billAmount: string;
  onChangeBillAmount: (val: string) => void;
  taxPercent: number;
  onChangeTaxPercent: (val: number) => void;
  serviceChargePercent: number;
  onChangeServiceChargePercent: (val: number) => void;
  tipPercent: number;
  onChangeTipPercent: (val: number) => void;
  customTip: string;
  onChangeCustomTip: (val: string) => void;
  isCustomTip: boolean;
  onSetIsCustomTip: (val: boolean) => void;
  numberOfPeople: number;
  onChangeNumberOfPeople: (val: number) => void;
  currency: CurrencyCode;
  personNames: Record<number, string>;
  onChangePersonName: (id: number, name: string) => void;
  onCalculate: () => void;
  onReset: () => void;
  hasErrors: boolean;
}

const OCCASION_PRESETS = ['Dinner', 'Brunch', 'Drinks', 'Groceries', 'Cabin Trip', 'Team Lunch'];
const COMMON_TAX_PRESETS = [0, 5, 8.875, 10];
const COMMON_SERVICE_PRESETS = [0, 5, 10, 15];

export const BillForm: React.FC<BillFormProps> = ({
  occasion,
  onChangeOccasion,
  billAmount,
  onChangeBillAmount,
  taxPercent,
  onChangeTaxPercent,
  serviceChargePercent,
  onChangeServiceChargePercent,
  tipPercent,
  onChangeTipPercent,
  customTip,
  onChangeCustomTip,
  isCustomTip,
  onSetIsCustomTip,
  numberOfPeople,
  onChangeNumberOfPeople,
  currency,
  personNames,
  onChangePersonName,
  onCalculate,
  onReset,
  hasErrors,
}) => {
  const currencySymbol = getCurrencySymbol(currency);
  const [showItemizedExtra, setShowItemizedExtra] = useState(
    taxPercent > 0 || serviceChargePercent > 0
  );
  const [showNamesList, setShowNamesList] = useState(true);

  const handleBillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'e' || e.key === 'E' || e.key === '-' || e.key === '+') {
      e.preventDefault();
    }
  };

  const handlePeopleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === '.' || e.key === 'e' || e.key === 'E' || e.key === '-' || e.key === '+') {
      e.preventDefault();
    }
  };

  const handlePeopleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/[^0-9]/g, '');
    if (rawVal === '') {
      onChangeNumberOfPeople(0);
    } else {
      const parsed = parseInt(rawVal, 10);
      onChangeNumberOfPeople(isNaN(parsed) ? 0 : Math.min(parsed, 50));
    }
  };

  const handleStepPeople = (delta: number) => {
    const nextVal = Math.min(50, Math.max(1, (numberOfPeople || 1) + delta));
    onChangeNumberOfPeople(nextVal);
  };

  const subtotalNum = parseFloat(billAmount) || 0;
  const computedTaxAmount = (subtotalNum * (taxPercent / 100)).toFixed(2);
  const computedServiceAmount = (subtotalNum * (serviceChargePercent / 100)).toFixed(2);
  const activeTipPct = isCustomTip ? parseFloat(customTip) || 0 : tipPercent;
  const computedTipAmount = (subtotalNum * (activeTipPct / 100)).toFixed(2);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm transition-colors space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Bill Parameters
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Set subtotal, tax, service, tip & participants
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Reset all inputs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="space-y-5">
        {/* Occasion Name */}
        <div>
          <label
            htmlFor="occasion-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            <span className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Occasion Name
            </span>
          </label>
          <input
            id="occasion-input"
            type="text"
            value={occasion}
            onChange={(e) => onChangeOccasion(e.target.value)}
            placeholder="e.g., Friday Sushi Dinner"
            maxLength={60}
            className="w-full h-11 px-3.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
          />
          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {OCCASION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeOccasion(preset)}
                className={`text-[11px] px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                  occasion === preset
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 font-medium border border-indigo-200 dark:border-indigo-800'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Bill Subtotal */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="bill-amount-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Bill Subtotal (Items / Food)
              </span>
            </label>
            <span className="text-[11px] text-slate-400">Pre-tax subtotal</span>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 dark:text-slate-500 font-mono font-medium text-sm">
              {currencySymbol}
            </div>
            <input
              id="bill-amount-input"
              type="number"
              step="0.01"
              min="0.01"
              value={billAmount}
              onChange={(e) => onChangeBillAmount(e.target.value)}
              onKeyDown={handleBillKeyDown}
              placeholder="0.00"
              className="w-full h-11 pl-9 pr-3.5 text-base font-mono font-semibold tabular-nums rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
            />
          </div>
        </div>

        {/* Itemized Subtotal: Tax % and Service Charge % Toggle */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowItemizedExtra(!showItemizedExtra)}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-left text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span>Itemized Tax & Service Charge</span>
              {(taxPercent > 0 || serviceChargePercent > 0) && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold">
                  {taxPercent > 0 ? `Tax ${taxPercent}%` : ''}
                  {taxPercent > 0 && serviceChargePercent > 0 ? ' · ' : ''}
                  {serviceChargePercent > 0 ? `Service ${serviceChargePercent}%` : ''}
                </span>
              )}
            </div>
            {showItemizedExtra ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showItemizedExtra && (
            <div className="p-4 bg-white dark:bg-slate-900 space-y-4 border-t border-slate-200 dark:border-slate-800">
              {/* Tax Percentage */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Sales Tax (%)
                  </label>
                  {subtotalNum > 0 && taxPercent > 0 && (
                    <span className="text-xs font-mono text-slate-500">
                      +{currencySymbol}{computedTaxAmount}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  {COMMON_TAX_PRESETS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onChangeTaxPercent(t)}
                      className={`px-2.5 py-1 text-xs rounded-md font-mono transition-colors cursor-pointer ${
                        taxPercent === t
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t}%
                    </button>
                  ))}
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.001"
                      value={taxPercent === 0 ? '' : taxPercent}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        onChangeTaxPercent(isNaN(v) ? 0 : Math.max(0, v));
                      }}
                      placeholder="Custom %"
                      className="w-full h-8 px-2 pr-6 text-xs font-mono rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2 top-2 text-[10px] text-slate-400">%</span>
                  </div>
                </div>
              </div>

              {/* Service Charge Percentage */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Service Charge (%)
                  </label>
                  {subtotalNum > 0 && serviceChargePercent > 0 && (
                    <span className="text-xs font-mono text-slate-500">
                      +{currencySymbol}{computedServiceAmount}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {COMMON_SERVICE_PRESETS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onChangeServiceChargePercent(s)}
                      className={`px-2.5 py-1 text-xs rounded-md font-mono transition-colors cursor-pointer ${
                        serviceChargePercent === s
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {s}%
                    </button>
                  ))}
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={serviceChargePercent === 0 ? '' : serviceChargePercent}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        onChangeServiceChargePercent(isNaN(v) ? 0 : Math.max(0, v));
                      }}
                      placeholder="Custom %"
                      className="w-full h-8 px-2 pr-6 text-xs font-mono rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2 top-2 text-[10px] text-slate-400">%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tip Percentage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Tip Percentage
              </span>
            </label>
            {subtotalNum > 0 && (
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                Tip: {currencySymbol}{computedTipAmount}
              </span>
            )}
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-2">
            {TIP_PRESETS.map((preset) => {
              const isSelected = !isCustomTip && tipPercent === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    onSetIsCustomTip(false);
                    onChangeTipPercent(preset);
                  }}
                  className={`h-9 px-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600 ring-offset-1 dark:ring-offset-slate-900'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {preset}%
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onSetIsCustomTip(true)}
              className={`h-9 px-2 text-xs font-semibold rounded-lg transition-all col-span-2 sm:col-span-1 cursor-pointer ${
                isCustomTip
                  ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600 ring-offset-1 dark:ring-offset-slate-900'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300'
              }`}
            >
              Custom
            </button>
          </div>

          {isCustomTip && (
            <div className="mt-2.5 flex items-center gap-2 animate-in fade-in duration-150">
              <div className="relative flex-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={customTip}
                  onChange={(e) => {
                    const val = e.target.value;
                    onChangeCustomTip(val);
                    const parsed = parseFloat(val);
                    if (!isNaN(parsed) && parsed >= 0) {
                      onChangeTipPercent(parsed);
                    }
                  }}
                  onKeyDown={handleBillKeyDown}
                  placeholder="Enter custom tip %"
                  className="w-full h-10 px-3 pr-8 text-sm font-mono font-medium rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 font-mono text-sm">
                  %
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSetIsCustomTip(false);
                  onChangeTipPercent(18);
                }}
                className="px-3 h-10 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Number of People */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="people-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Number of People
              </span>
            </label>
            <span className="text-[11px] text-slate-400">Integer only (min 1)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStepPeople(-1)}
              disabled={numberOfPeople <= 1}
              aria-label="Decrease people count"
              className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <input
                id="people-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={numberOfPeople === 0 ? '' : numberOfPeople}
                onChange={handlePeopleInputChange}
                onKeyDown={handlePeopleKeyDown}
                placeholder="1"
                className="w-full h-11 text-center font-mono font-bold text-base tabular-nums rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={() => handleStepPeople(1)}
              disabled={numberOfPeople >= 50}
              aria-label="Increase people count"
              className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 disabled:opacity-40 text-slate-700 dark:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Custom Participant Names Section */}
        {numberOfPeople >= 1 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowNamesList(!showNamesList)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-left text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Customize Participant Names ({numberOfPeople})</span>
              </div>
              {showNamesList ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showNamesList && (
              <div className="p-3.5 bg-white dark:bg-slate-900 space-y-2 border-t border-slate-200 dark:border-slate-800 max-h-56 overflow-y-auto">
                {Array.from({ length: numberOfPeople }).map((_, idx) => {
                  const personId = idx + 1;
                  const currentName = personNames[personId] || '';

                  return (
                    <div key={personId} className="flex items-center gap-2">
                      <span className="w-16 shrink-0 text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        #{personId}
                      </span>
                      <input
                        type="text"
                        value={currentName}
                        onChange={(e) => onChangePersonName(personId, e.target.value)}
                        placeholder={`Person ${personId}`}
                        maxLength={35}
                        className="flex-1 h-8 px-2.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onCalculate}
          className={`w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer ${
            hasErrors
              ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-indigo-600/20'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculate Split</span>
        </button>
      </div>
    </div>
  );
};
