export type Currency = 'VND' | 'USD' | 'EUR';

export interface CurrencyInfo {
  code: Currency;
  symbol: string;
  name: string;
  rate: number; // Exchange rate to VND
}

export const CURRENCIES: Record<Currency, CurrencyInfo> = {
  VND: { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', rate: 1 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 25000 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rate: 27000 },
};

/**
 * Convert amount from VND to target currency
 */
export const convertCurrency = (amountVND: number, toCurrency: Currency): number => {
  const rate = CURRENCIES[toCurrency].rate;
  return amountVND / rate;
};

/**
 * Format amount with currency
 */
export const formatCurrency = (amount: number, currency: Currency): string => {
  const info = CURRENCIES[currency];
  const converted = convertCurrency(amount, currency);
  
  if (currency === 'VND') {
    return `${converted.toLocaleString('vi-VN')} ${info.symbol}`;
  }
  
  return `${info.symbol}${converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

