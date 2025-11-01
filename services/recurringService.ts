import { RecurringTransaction, Transaction } from '../types';

/**
 * Calculate the next occurrence date based on frequency
 */
export const calculateNextOccurrence = (
  lastDate: string,
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
): string => {
  const date = new Date(lastDate);

  switch (frequency) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'monthly':
      // Add 1 month, handle edge cases (e.g., Jan 31 → Feb 28/29)
      const currentMonth = date.getMonth();
      date.setMonth(currentMonth + 1);
      // If day changed (e.g., Jan 31 → Mar 3), set to last day of previous month
      if (date.getMonth() !== (currentMonth + 1) % 12) {
        date.setDate(0); // Last day of previous month
      }
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
  }

  return date.toISOString().split('T')[0];
};

/**
 * Check if a recurring transaction should create a new transaction today
 */
export const shouldCreateTransaction = (
  recurring: RecurringTransaction,
  today: string
): boolean => {
  // Not active
  if (!recurring.isActive) return false;

  // Past end date
  if (recurring.endDate && today > recurring.endDate) return false;

  // Calculate next occurrence
  const lastCreated = recurring.lastCreated || recurring.startDate;
  const nextOccurrence = calculateNextOccurrence(lastCreated, recurring.frequency);

  // Should create if today >= nextOccurrence
  return today >= nextOccurrence;
};

/**
 * Generate a transaction from recurring config
 */
export const generateTransaction = (
  recurring: RecurringTransaction,
  date: string
): Omit<Transaction, 'id'> => {
  return {
    ...recurring.transaction,
    date,
  };
};

/**
 * Get display text for frequency
 */
export const getFrequencyText = (frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'): string => {
  const map = {
    daily: 'Hàng ngày',
    weekly: 'Hàng tuần',
    monthly: 'Hàng tháng',
    yearly: 'Hàng năm',
  };
  return map[frequency];
};

