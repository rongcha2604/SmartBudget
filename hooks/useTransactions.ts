import { useMemo, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Transaction, TransactionType } from '../types';
import { INITIAL_TRANSACTIONS } from '../constants';

interface UseTransactionsProps {
  updateAccountBalance: (accountId: string, amount: number, type: TransactionType) => void;
  showToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
  checkBudgetNotifications?: (category: string, amount: number, type: TransactionType) => void;
}

export const useTransactions = ({
  updateAccountBalance,
  showToast,
  checkBudgetNotifications,
}: UseTransactionsProps) => {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', INITIAL_TRANSACTIONS);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: new Date().toISOString() };
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update account balance
    updateAccountBalance(transaction.accountId, transaction.amount, transaction.type);
    
    // Check budget notifications if callback provided (called from App.tsx after state update)
    if (checkBudgetNotifications) {
      checkBudgetNotifications(transaction.category, transaction.amount, transaction.type);
    }
    
    showToast('Đã thêm giao dịch thành công!', 'success');
  }, [setTransactions, updateAccountBalance, checkBudgetNotifications, showToast]);

  const updateTransaction = useCallback((transaction: Omit<Transaction, 'id'>, id: string) => {
    const oldTransaction = transactions.find(t => t.id === id);
    if (oldTransaction) {
      // Reverse old balance
      const reverseType = oldTransaction.type === TransactionType.INCOME ? TransactionType.EXPENSE : TransactionType.INCOME;
      updateAccountBalance(oldTransaction.accountId, oldTransaction.amount, reverseType);
      
      // Apply new balance
      updateAccountBalance(transaction.accountId, transaction.amount, transaction.type);
    }
    
    setTransactions(prev => prev.map(t => t.id === id ? { ...transaction, id } : t));
    showToast('Đã cập nhật giao dịch!', 'success');
  }, [transactions, setTransactions, updateAccountBalance, showToast]);

  const deleteTransaction = useCallback((id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      // Reverse account balance
      const reverseType = transaction.type === TransactionType.INCOME ? TransactionType.EXPENSE : TransactionType.INCOME;
      updateAccountBalance(transaction.accountId, transaction.amount, reverseType);
    }
    
    setTransactions(prev => prev.filter(t => t.id !== id));
    showToast('Đã xóa giao dịch!', 'info');
  }, [transactions, setTransactions, updateAccountBalance, showToast]);

  const totals = useMemo(() => {
    return transactions.reduce((acc, t) => {
      if (t.type === TransactionType.INCOME) {
        acc.income += Number(t.amount);
      } else {
        acc.expense += Number(t.amount);
      }
      return acc;
    }, { income: 0, expense: 0 });
  }, [transactions]);
  
  const balance = totals.income - totals.expense;

  const addTransactions = useCallback((newTransactions: Transaction[]) => {
    setTransactions(prev => [...newTransactions, ...prev]);
  }, [setTransactions]);

  const adjustBalance = useCallback((newBalanceValue: number, accountId?: string) => {
    const currentBalance = totals.income - totals.expense;
    const difference = newBalanceValue - currentBalance;
    if (difference === 0) return;

    const transaction: Omit<Transaction, 'id'> = {
        amount: Math.abs(difference),
        category: 'Điều chỉnh số dư',
        date: new Date().toISOString().split('T')[0],
        note: 'Cập nhật số dư thủ công',
        type: difference > 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
        accountId: accountId || '',
    };
    const newTransaction = { ...transaction, id: new Date().toISOString() };
    setTransactions(prev => [newTransaction, ...prev]);
  }, [totals, setTransactions]);

  return {
    transactions,
    setTransactions,
    addTransaction,
    addTransactions,
    updateTransaction,
    deleteTransaction,
    totals,
    balance,
    adjustBalance,
  };
};

