import { CurrencyCode, CurrencyConfig, PersonShare, SplitCalculation, SplitFormState } from '../types';

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
];

export const TIP_PRESETS = [0, 10, 15, 18, 20, 25];

export function getCurrencySymbol(code: CurrencyCode): string {
  const found = CURRENCIES.find((c) => c.code === code);
  return found ? found.symbol : '$';
}

export function formatCurrency(amount: number, symbol: string, decimals = 2): string {
  if (isNaN(amount) || !isFinite(amount)) return `${symbol}0.00`;
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${amount < 0 ? '-' : ''}${symbol}${formatted}`;
}

export interface ValidationResult {
  isValid: boolean;
  errors: {
    bill?: string;
    people?: string;
  };
}

export function validateInputs(billAmountStr: string, numberOfPeople: number): ValidationResult {
  const errors: { bill?: string; people?: string } = {};

  const cleanBillStr = billAmountStr.trim();
  if (!cleanBillStr) {
    errors.bill = 'Total bill amount is required.';
  } else {
    const num = parseFloat(cleanBillStr);
    if (isNaN(num)) {
      errors.bill = 'Please enter a valid numeric bill amount.';
    } else if (num <= 0) {
      errors.bill = 'Bill amount must be greater than zero.';
    }
  }

  if (numberOfPeople === undefined || numberOfPeople === null || isNaN(numberOfPeople)) {
    errors.people = 'Number of people is required.';
  } else if (!Number.isInteger(numberOfPeople)) {
    errors.people = 'Number of people must be a whole integer.';
  } else if (numberOfPeople < 1) {
    errors.people = 'At least 1 person is required to split the bill.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateSplit(
  billAmountNum: number,
  taxPercentNum: number,
  serviceChargePercentNum: number,
  tipPercentNum: number,
  numberOfPeople: number,
  personNames: Record<number, string> = {},
  paidStatus: Record<number, boolean> = {}
): SplitCalculation | null {
  if (billAmountNum <= 0 || numberOfPeople < 1 || !Number.isInteger(numberOfPeople)) {
    return null;
  }

  // Convert to integer cents to avoid floating point imprecision
  const billCents = Math.round(billAmountNum * 100);
  const normalizedTaxPercent = Math.max(0, taxPercentNum || 0);
  const normalizedServicePercent = Math.max(0, serviceChargePercentNum || 0);
  const normalizedTipPercent = Math.max(0, tipPercentNum || 0);

  const taxCents = Math.round(billCents * (normalizedTaxPercent / 100));
  const serviceChargeCents = Math.round(billCents * (normalizedServicePercent / 100));
  const tipCents = Math.round(billCents * (normalizedTipPercent / 100));
  const totalCents = billCents + taxCents + serviceChargeCents + tipCents;

  const n = numberOfPeople;
  const baseShareCents = Math.floor(totalCents / n);
  const remainderCents = totalCents % n;

  // Breakdown components per person for itemized display
  const baseBillCentsPerPerson = Math.floor(billCents / n);
  const remainderBillCents = billCents % n;

  const baseTaxCentsPerPerson = Math.floor(taxCents / n);
  const remainderTaxCents = taxCents % n;

  const baseServiceCentsPerPerson = Math.floor(serviceChargeCents / n);
  const remainderServiceCents = serviceChargeCents % n;

  const baseTipCentsPerPerson = Math.floor(tipCents / n);
  const remainderTipCents = tipCents % n;

  const shares: PersonShare[] = [];
  let accumulatedShareCents = 0;

  for (let i = 0; i < n; i++) {
    const hasExtraPenny = i < remainderCents;
    const shareCents = baseShareCents + (hasExtraPenny ? 1 : 0);
    accumulatedShareCents += shareCents;

    const personBillCents = baseBillCentsPerPerson + (i < remainderBillCents ? 1 : 0);
    const personTaxCents = baseTaxCentsPerPerson + (i < remainderTaxCents ? 1 : 0);
    const personServiceCents = baseServiceCentsPerPerson + (i < remainderServiceCents ? 1 : 0);
    const personTipCents = baseTipCentsPerPerson + (i < remainderTipCents ? 1 : 0);

    const defaultName = `Person ${i + 1}`;
    const customName = personNames[i + 1]?.trim();

    shares.push({
      id: i + 1,
      name: customName || defaultName,
      share: shareCents / 100,
      shareCents,
      hasExtraPenny,
      baseShare: personBillCents / 100,
      taxShare: personTaxCents / 100,
      serviceShare: personServiceCents / 100,
      tipShare: personTipCents / 100,
      isPaid: Boolean(paidStatus[i + 1]),
    });
  }

  // Exact math guarantee
  const isExact = accumulatedShareCents === totalCents;

  return {
    billAmount: billCents / 100,
    billCents,
    taxPercent: normalizedTaxPercent,
    taxAmount: taxCents / 100,
    taxCents,
    serviceChargePercent: normalizedServicePercent,
    serviceChargeAmount: serviceChargeCents / 100,
    serviceChargeCents,
    tipPercent: normalizedTipPercent,
    tipAmount: tipCents / 100,
    tipCents,
    totalAmount: totalCents / 100,
    totalCents,
    numberOfPeople: n,
    baseShareCents,
    remainderCents,
    shares,
    isExact,
  };
}

export function generateBreakdownText(
  calc: SplitCalculation,
  occasion: string,
  symbol: string
): string {
  const title = occasion.trim() || 'EvenSplit Bill Breakdown';
  const divider = '────────────────────────────────────';
  const shortDivider = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';

  const sharesText = calc.shares
    .map((p) => {
      const extra = p.hasExtraPenny ? ' (+$0.01 fair round)' : '';
      const paid = p.isPaid ? ' [PAID]' : ' [PENDING]';
      return `• ${p.name}: ${formatCurrency(p.share, symbol)}${extra}${paid}`;
    })
    .join('\n');

  const lines = [
    `🧾 ${title}`,
    divider,
    `Subtotal:      ${formatCurrency(calc.billAmount, symbol)}`,
  ];

  if (calc.taxPercent > 0) {
    lines.push(`Tax (${calc.taxPercent}%):        ${formatCurrency(calc.taxAmount, symbol)}`);
  }
  if (calc.serviceChargePercent > 0) {
    lines.push(`Service (${calc.serviceChargePercent}%):    ${formatCurrency(calc.serviceChargeAmount, symbol)}`);
  }
  lines.push(`Tip (${calc.tipPercent}%):        ${formatCurrency(calc.tipAmount, symbol)}`);
  lines.push(`Grand Total:   ${formatCurrency(calc.totalAmount, symbol)}`);
  lines.push(`Party Size:    ${calc.numberOfPeople} people`);
  lines.push(shortDivider);
  lines.push('Settlement Breakdown:');
  lines.push(sharesText);
  lines.push(divider);
  lines.push(`Verification: All individual shares equal ${formatCurrency(calc.totalAmount, symbol)} exact.`);
  lines.push('Generated with EvenSplit');

  return lines.join('\n');
}

export function encodeStateToHash(state: SplitFormState): string {
  const params = new URLSearchParams();
  if (state.billAmount) params.set('b', state.billAmount);
  if (state.occasion) params.set('occ', state.occasion);
  if (state.taxPercent > 0) params.set('tax', state.taxPercent.toString());
  if (state.serviceChargePercent > 0) params.set('sc', state.serviceChargePercent.toString());
  if (state.tipPercent !== undefined) params.set('tip', state.tipPercent.toString());
  if (state.isCustomTip && state.customTip) params.set('ctip', state.customTip);
  if (state.numberOfPeople) params.set('n', state.numberOfPeople.toString());
  if (state.currency) params.set('cur', state.currency);

  const names: string[] = [];
  for (let i = 1; i <= state.numberOfPeople; i++) {
    names.push(state.personNames[i] || '');
  }
  if (names.some((n) => n.trim().length > 0)) {
    params.set('names', names.join('~'));
  }

  return `#${params.toString()}`;
}

export function decodeHashToState(hash: string): Partial<SplitFormState> | null {
  if (!hash || hash.length <= 1) return null;
  try {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const params = new URLSearchParams(raw);
    const result: Partial<SplitFormState> = {};

    if (params.has('b')) result.billAmount = params.get('b')!;
    if (params.has('occ')) result.occasion = params.get('occ')!;
    if (params.has('tax')) result.taxPercent = parseFloat(params.get('tax')!) || 0;
    if (params.has('sc')) result.serviceChargePercent = parseFloat(params.get('sc')!) || 0;
    if (params.has('tip')) result.tipPercent = parseFloat(params.get('tip')!) || 0;
    if (params.has('ctip')) {
      result.isCustomTip = true;
      result.customTip = params.get('ctip')!;
    }
    if (params.has('n')) {
      const n = parseInt(params.get('n')!, 10);
      if (!isNaN(n) && n >= 1) result.numberOfPeople = n;
    }
    if (params.has('cur')) {
      const cur = params.get('cur') as CurrencyCode;
      if (['USD', 'EUR', 'GBP', 'INR', 'JPY'].includes(cur)) result.currency = cur;
    }
    if (params.has('names')) {
      const rawNames = params.get('names')!.split('~');
      const personNames: Record<number, string> = {};
      rawNames.forEach((name, idx) => {
        if (name && name.trim()) personNames[idx + 1] = name.trim();
      });
      result.personNames = personNames;
    }
    return result;
  } catch (err) {
    console.warn('Failed to parse URL hash state', err);
    return null;
  }
}
