import { useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { RecurringTransaction, Transaction } from '../types';
import { shouldCreateTransaction, generateTransaction } from '../services/recurringService';

interface UseRecurringTransactionsProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  showToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
}

export const useRecurringTransactions = ({
  transactions,
  setTransactions,
  showToast,
}: UseRecurringTransactionsProps) => {
  const [recurringTransactions, setRecurringTransactions] = useLocalStorage<RecurringTransaction[]>('recurringTransactions', []);

  // Check recurring transactions every hour
  useEffect(() => {
    const checkRecurring = () => {
      const today = new Date().toISOString().split('T')[0];
      
      recurringTransactions.forEach(recurring => {
        if (shouldCreateTransaction(recurring, today)) {
          // Auto-create transaction
          const newTransaction: Transaction = {
            ...generateTransaction(recurring, today),
            id: `recurring-${Date.now()}-${Math.random()}`,
          };
          
          setTransactions(prev => [newTransaction, ...prev]);
          
          // Update lastCreated
          setRecurringTransactions(prev =>
            prev.map(r =>
              r.id === recurring.id
                ? { ...r, lastCreated: today }
                : r
            )
          );
          
          showToast(`Đã tạo giao dịch lặp lại: ${recurring.transaction.note || recurring.transaction.category}`, 'info');
        }
      });
    };

    // Check immediately on mount
    checkRecurring();

    // Then check every hour
    const interval = setInterval(checkRecurring, 3600000); // 1 hour

    return () => clearInterval(interval);
  }, [recurringTransactions, setTransactions, setRecurringTransactions, showToast]);

  return {
    recurringTransactions,
    setRecurringTransactions,
  };
};

