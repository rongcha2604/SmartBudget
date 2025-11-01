import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { AdminConfig, Account, Transaction, TransactionType } from '../types';
import { hashPassword, verifyPassword } from '../utils/encryption';

interface UseAdminProps {
  accounts: Account[];
  setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  showToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
  addNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const useAdmin = ({
  accounts,
  setAccounts,
  setTransactions,
  showToast,
  addNotification,
}: UseAdminProps) => {
  const [adminConfig, setAdminConfig] = useLocalStorage<AdminConfig | null>('adminConfig', null);
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [showPasswordRecovery, setShowPasswordRecovery] = useState(false);

  const handleSetupAdmin = useCallback((password: string, securityQuestion: string, securityAnswer: string) => {
    const config: AdminConfig = {
      passwordHash: hashPassword(password),
      securityQuestion,
      securityAnswer: securityAnswer.toLowerCase(),
    };
    setAdminConfig(config);
    setShowAdminSetup(false);
    showToast('✅ Đã thiết lập mật khẩu Admin!', 'success');
    addNotification('👑 Admin đã được thiết lập', 'Bạn có thể điều chỉnh số dư tài khoản trong tab Tài khoản.', 'success');
  }, [setAdminConfig, showToast, addNotification]);

  const handleResetPassword = useCallback((newPassword: string) => {
    if (!adminConfig) return;
    const newConfig: AdminConfig = {
      ...adminConfig,
      passwordHash: hashPassword(newPassword),
    };
    setAdminConfig(newConfig);
    setShowPasswordRecovery(false);
    showToast('✅ Đã đặt lại mật khẩu Admin!', 'success');
  }, [adminConfig, setAdminConfig, showToast]);

  const adjustAccountBalance = useCallback((accountId: string, newBalance: number, password: string, note: string) => {
    if (!adminConfig) {
      showToast('⚠️ Chưa thiết lập mật khẩu Admin!', 'danger');
      return;
    }

    if (!verifyPassword(password, adminConfig.passwordHash)) {
      showToast('❌ Mật khẩu Admin không đúng!', 'danger');
      return;
    }

    const account = accounts.find(a => a.id === accountId);
    if (!account) return;

    const difference = newBalance - account.balance;
    
    // Update account balance
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, balance: newBalance } : acc
    ));

    // Create adjustment transaction
    const adjustmentTransaction: Transaction = {
      id: `adjust-${Date.now()}`,
      amount: Math.abs(difference),
      category: 'Điều chỉnh số dư',
      date: new Date().toISOString().split('T')[0],
      note: `${note} (Điều chỉnh: ${difference > 0 ? '+' : ''}${difference.toLocaleString('vi-VN')}₫)`,
      type: difference > 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
      accountId,
    };

    setTransactions(prev => [adjustmentTransaction, ...prev]);
    showToast('✅ Đã điều chỉnh số dư thành công!', 'success');
    addNotification(
      '💰 Đã điều chỉnh số dư',
      `${account.name}: ${difference > 0 ? '+' : ''}${difference.toLocaleString('vi-VN')}₫`,
      'info'
    );
  }, [adminConfig, accounts, setAccounts, setTransactions, showToast, addNotification]);

  return {
    adminConfig,
    showAdminSetup,
    setShowAdminSetup,
    showPasswordRecovery,
    setShowPasswordRecovery,
    handleSetupAdmin,
    handleResetPassword,
    adjustAccountBalance,
  };
};

