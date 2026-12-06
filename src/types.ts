export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export interface PersonShare {
  id: number;
  name: string;
  share: number;
  shareCents: number;
  hasExtraPenny: boolean;
  baseShare: number;
  taxShare: number;
  serviceShare: number;
  tipShare: number;
  isPaid?: boolean;
}

export interface SplitCalculation {
  billAmount: number;
  billCents: number;
  taxPercent: number;
  taxAmount: number;
  taxCents: number;
  serviceChargePercent: number;
  serviceChargeAmount: number;
  serviceChargeCents: number;
  tipPercent: number;
  tipAmount: number;
  tipCents: number;
  totalAmount: number;
  totalCents: number;
  numberOfPeople: number;
  baseShareCents: number;
  remainderCents: number;
  shares: PersonShare[];
  isExact: boolean;
}

export interface SplitFormState {
  occasion: string;
  billAmount: string;
  taxPercent: number;
  serviceChargePercent: number;
  tipPercent: number;
  customTip: string;
  isCustomTip: boolean;
  numberOfPeople: number;
  currency: CurrencyCode;
  personNames: Record<number, string>;
  paidStatus: Record<number, boolean>;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  occasion: string;
  subtotal: number;
  taxPercent: number;
  serviceChargePercent: number;
  tipPercent: number;
  totalAmount: number;
  numberOfPeople: number;
  currency: CurrencyCode;
  shares: { name: string; share: number; isPaid?: boolean }[];
  fullState: SplitFormState;
}
