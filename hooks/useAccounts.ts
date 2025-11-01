import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Account, Transaction, TransactionType } from '../types';
import { INITIAL_ACCOUNTS } from '../constants';

interface UseAccountsProps {
  transactions: Transaction[];
  showToast?: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
}

export const useAccounts = ({ transactions, showToast }: UseAccountsProps = { transactions: [] }) => {
  const [accounts, setAccounts] = useLocalStorage<Account[]>('accounts', INITIAL_ACCOUNTS);

  const addAccount = useCallback((account: Omit<Account, 'id' | 'balance'>) => {
    const newAccount: Account = {
      ...account,
      id: `acc-${Date.now()}`,
      balance: 0,
    };
    setAccounts(prev => [...prev, newAccount]);
    showToast?.(`Đã thêm tài khoản "${account.name}"!`, 'success');
  }, [setAccounts, showToast]);

  const updateAccount = useCallback((id: string, account: Omit<Account, 'id' | 'balance'>) => {
    setAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...account } : acc));
    showToast?.('Đã cập nhật tài khoản!', 'success');
  }, [setAccounts, showToast]);

  const deleteAccount = useCallback((id: string) => {
    const account = accounts.find(a => a.id === id);
    const hasTransactions = transactions.some(t => t.accountId === id);
    
    if (hasTransactions) {
      showToast?.('Không thể xóa tài khoản có giao dịch!', 'danger');
      return;
    }
    
    setAccounts(prev => prev.filter(a => a.id !== id));
    showToast?.(`Đã xóa tài khoản "${account?.name}"!`, 'info');
  }, [accounts, transactions, setAccounts, showToast]);

  const updateAccountBalance = useCallback((accountId: string, amount: number, type: TransactionType) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === accountId) {
        const change = type === TransactionType.INCOME ? amount : -amount;
        return { ...acc, balance: acc.balance + change };
      }
      return acc;
    }));
  }, [setAccounts]);

  const transferMoney = useCallback((
    fromAccountId: string,
    toAccountId: string,
    amount: number,
    note: string,
    createTransactions: (transactions: Transaction[]) => void
  ) => {
    // Create expense transaction from source account
    const expenseTransaction: Transaction = {
      id: `transfer-out-${Date.now()}`,
      amount,
      category: 'Chuyển tiền',
      date: new Date().toISOString().split('T')[0],
      note: note + ' (Chuyển đi)',
      type: TransactionType.EXPENSE,
      accountId: fromAccountId,
    };

    // Create income transaction to destination account
    const incomeTransaction: Transaction = {
      id: `transfer-in-${Date.now()}`,
      amount,
      category: 'Chuyển tiền',
      date: new Date().toISOString().split('T')[0],
      note: note + ' (Nhận vào)',
      type: TransactionType.INCOME,
      accountId: toAccountId,
    };

    createTransactions([incomeTransaction, expenseTransaction]);
    
    // Update balances
    setAccounts(prev => prev.map(acc => {
      if (acc.id === fromAccountId) return { ...acc, balance: acc.balance - amount };
      if (acc.id === toAccountId) return { ...acc, balance: acc.balance + amount };
      return acc;
    }));

    showToast?.('Chuyển tiền thành công!', 'success');
  }, [setAccounts, showToast]);

  return {
    accounts,
    setAccounts,
    addAccount,
    updateAccount,
    deleteAccount,
    updateAccountBalance,
    transferMoney,
  };
};

