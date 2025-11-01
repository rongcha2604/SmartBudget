import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Screen, CategoryItem, Category, SavingsGoal, RecurringTransaction, Currency } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CATEGORIES, DAILY_QUOTES, INITIAL_ACCOUNTS } from './constants';
import { BackupData } from './utils/backup';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import { useNotifications } from './hooks/useNotifications';
import { useModal } from './hooks/useModal';
import { useAccounts } from './hooks/useAccounts';
import { useBudgets } from './hooks/useBudgets';
import { useTransactions } from './hooks/useTransactions';
import { usePINLock } from './hooks/usePINLock';
import { useAdmin } from './hooks/useAdmin';
import { useRecurringTransactions } from './hooks/useRecurringTransactions';
import BottomNav from './components/BottomNav';
import TransactionModal from './components/TransactionModal';
import { ToastContainer } from './components/Toast';
import { NotificationCenter } from './components/NotificationCenter';
import { LockScreen } from './components/LockScreen';
import { PINSetup } from './components/PINSetup';
import { AdminSetup } from './components/AdminSetup';
import { PasswordRecovery } from './components/PasswordRecovery';
import { ResetDataModal } from './components/ResetDataModal';
import SkeletonLoader from './components/SkeletonLoader';
import { autoBackup } from './utils/backup';
import { Transaction } from './types';

// Lazy load screen components for better performance
const Dashboard = lazy(() => import('./components/Dashboard'));
const TransactionList = lazy(() => import('./components/TransactionList'));
const Reports = lazy(() => import('./components/Reports'));
const Budgets = lazy(() => import('./components/Budgets'));
const Settings = lazy(() => import('./components/Settings'));
const Accounts = lazy(() => import('./components/Accounts'));

const App: React.FC = () => {
  // Basic hooks (no dependencies)
  const { isDarkMode, setIsDarkMode } = useTheme();
  const { toasts, showToast, dismissToast } = useToast();
  const { notifications, addNotification, markAsRead, markAllAsRead, clearAllNotifications } = useNotifications();
  const { isModalOpen, modalMode, editingTransaction, openAddModal, openEditModal, closeModal } = useModal();
  const {
    appPIN,
    isLocked,
    showPINSetup,
    setShowPINSetup,
    handleSetPIN,
    handleUnlock,
    handleDisablePIN,
    handleEnablePIN,
  } = usePINLock();

  // Data storage hooks
  const [categories, setCategories] = useLocalStorage<CategoryItem[]>('categories', CATEGORIES);
  const [goals, setGoals] = useLocalStorage<SavingsGoal[]>('savingsGoals', []);
  const [currency, setCurrency] = useLocalStorage<Currency>('currency', 'VND');
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [showResetDataModal, setShowResetDataModal] = useState(false);

  // Complex hooks with dependencies (need to initialize in order)
  
  // Step 1: Initialize useAccounts (will need transactions later, but can start with empty)
  // We'll pass transactions when needed (for deleteAccount check)
  const accounts = useAccounts({ transactions: [], showToast });
  
  // Step 2: Initialize useBudgets (doesn't need transactions in constructor)
  const budgetsHook = useBudgets({
    showToast,
    addNotification,
  });
  
  // Step 3: Initialize useTransactions (needs updateAccountBalance from accounts)
  const transactionsHook = useTransactions({
    updateAccountBalance: accounts.updateAccountBalance,
    showToast,
  });
  
  // Create checkBudgetNotifications callback that uses latest transactions
  const checkBudgetNotificationsCallback = useCallback((category: string, amount: number, type: any) => {
    budgetsHook.checkBudgetNotifications(category, amount, type, transactionsHook.transactions);
  }, [budgetsHook.checkBudgetNotifications, transactionsHook.transactions]);
  
  // Create deleteAccount wrapper that passes current transactions
  const deleteAccount = useCallback((id: string) => {
    const accountToDelete = accounts.accounts.find(a => a.id === id);
    const hasTransactions = transactionsHook.transactions.some(t => t.accountId === id);
    
    if (hasTransactions) {
      showToast('Không thể xóa tài khoản có giao dịch!', 'danger');
      return;
    }
    
    accounts.setAccounts(prev => prev.filter(a => a.id !== id));
    showToast(`Đã xóa tài khoản "${accountToDelete?.name}"!`, 'info');
  }, [accounts, transactionsHook.transactions, showToast]);
  
  // Step 5: Initialize useAdmin
  const adminHook = useAdmin({
    accounts: accounts.accounts,
    setAccounts: accounts.setAccounts,
    setTransactions: transactionsHook.setTransactions,
    showToast,
    addNotification,
  });

  // Step 7: Initialize useRecurringTransactions
  const recurringTransactionsHook = useRecurringTransactions({
    transactions: transactionsHook.transactions,
    setTransactions: transactionsHook.setTransactions,
    showToast,
  });

  // Auto backup check on mount
  useEffect(() => {
    autoBackup(
      transactionsHook.transactions,
      budgetsHook.budgets,
      categories,
      (message) => {
        showToast(`💾 ${message}`, 'info');
      },
      (error) => {
        console.error('Auto backup failed:', error);
      }
    );
  }, []); // Only run on mount

  // PIN setup handlers
  useEffect(() => {
    if (appPIN && handleSetPIN) {
      const pinHandler = (pin: string) => {
        handleSetPIN(pin);
        showToast('✅ Đã thiết lập mã PIN bảo mật!', 'success');
        addNotification('🔒 Bảo mật đã kích hoạt', 'Ứng dụng của bạn giờ được bảo vệ bằng mã PIN.', 'success');
      };
      // Store handler for PINSetup to use
      (window as any).__pinHandler = pinHandler;
    }
  }, [appPIN, handleSetPIN, showToast, addNotification]);

  const handleSetPINWithNotification = useCallback((pin: string) => {
    handleSetPIN(pin);
    showToast('✅ Đã thiết lập mã PIN bảo mật!', 'success');
    addNotification('🔒 Bảo mật đã kích hoạt', 'Ứng dụng của bạn giờ được bảo vệ bằng mã PIN.', 'success');
  }, [handleSetPIN, showToast, addNotification]);

  const handleDisablePINWithNotification = useCallback(() => {
    handleDisablePIN();
    showToast('🔓 Đã tắt mã PIN bảo mật', 'info');
  }, [handleDisablePIN, showToast]);

  // Category management
  const addCategory = useCallback((category: Category) => {
    const newCategory: CategoryItem = {
      name: category,
      icon: 'other',
      type: 'both',
      color: '#A855F7'
    };
    if (!categories.some(c => c.name.toLowerCase() === category.toLowerCase())) {
      setCategories(prev => [...prev, newCategory]);
    }
  }, [categories, setCategories]);

  // Savings goals management
  const addGoal = useCallback((goal: Omit<SavingsGoal, 'id'>) => {
    setGoals(prev => [{ ...goal, id: new Date().toISOString() }, ...prev]);
    showToast('Đã thêm mục tiêu tiết kiệm!', 'success');
  }, [setGoals, showToast]);

  const updateGoal = useCallback((id: string, updates: Partial<SavingsGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
    if (updates.currentAmount) {
      const goal = goals.find(g => g.id === id);
      if (goal && (goal.currentAmount + (updates.currentAmount - goal.currentAmount)) >= goal.targetAmount) {
        showToast('🎉 Chúc mừng! Bạn đã hoàn thành mục tiêu!', 'success');
      }
    }
  }, [goals, setGoals, showToast]);

  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    showToast('Đã xóa mục tiêu!', 'info');
  }, [setGoals, showToast]);

  // Transaction modal handlers
  const handleSaveTransaction = useCallback((
    transaction: Omit<Transaction, 'id'>,
    id?: string,
    recurring?: Omit<RecurringTransaction, 'id' | 'transaction'>
  ) => {
    if (modalMode === 'edit' && id) {
      transactionsHook.updateTransaction(transaction, id);
      // Check budget notifications after update
      setTimeout(() => {
        if (transaction.type === 'EXPENSE') {
          checkBudgetNotificationsCallback(transaction.category, transaction.amount, transaction.type);
        }
      }, 0);
    } else {
      transactionsHook.addTransaction(transaction);
      // Check budget notifications after add (use setTimeout to ensure state is updated)
      setTimeout(() => {
        if (transaction.type === 'EXPENSE') {
          checkBudgetNotificationsCallback(transaction.category, transaction.amount, transaction.type);
        }
      }, 0);
      
      // If recurring config provided, save it
      if (recurring) {
        const newRecurring: RecurringTransaction = {
          ...recurring,
          id: `rec-${Date.now()}`,
          transaction,
        };
        // Store recurring transaction
        recurringTransactionsHook.setRecurringTransactions(prev => [newRecurring, ...prev]);
        showToast(`Đã thiết lập giao dịch lặp lại ${recurring.frequency === 'daily' ? 'hàng ngày' : recurring.frequency === 'weekly' ? 'hàng tuần' : recurring.frequency === 'monthly' ? 'hàng tháng' : 'hàng năm'}`, 'success');
      }
    }
  }, [modalMode, transactionsHook, showToast, checkBudgetNotificationsCallback, recurringTransactionsHook.setRecurringTransactions]);

  // Data restore
  const handleRestoreData = useCallback((data: BackupData) => {
    transactionsHook.setTransactions(data.transactions);
    budgetsHook.setBudgets(data.budgets);
    setCategories(data.categories);
  }, [transactionsHook, budgetsHook, setCategories]);

  // Reset all data
  const handleResetAllData = useCallback(() => {
    transactionsHook.setTransactions([]);
    budgetsHook.setBudgets([]);
    setCategories(CATEGORIES);
    setGoals([]);
    accounts.setAccounts([]);
    recurringTransactionsHook.setRecurringTransactions([]);
    // Reset notifications is handled by useNotifications hook
    setShowResetDataModal(false);
    showToast('✅ Đã xóa toàn bộ dữ liệu!', 'success');
  }, [transactionsHook, budgetsHook, setCategories, setGoals, accounts, recurringTransactionsHook.setRecurringTransactions, setShowResetDataModal, showToast]);

  // Transfer money wrapper
  const handleTransferMoney = useCallback((fromAccountId: string, toAccountId: string, amount: number, note: string) => {
    accounts.transferMoney(fromAccountId, toAccountId, amount, note, transactionsHook.addTransactions);
  }, [accounts, transactionsHook]);

  const screenTitles: Record<Screen, string> = {
    dashboard: "Tổng Quan",
    transactions: "Lịch Sử Giao Dịch",
    reports: "Báo Cáo & Phân Tích",
    budgets: "Quản Lý Ngân Sách",
    accounts: "Tài Khoản",
    settings: "Cài Đặt"
  };

  const getSkeletonFallback = (screen: Screen) => {
    switch (screen) {
      case 'dashboard':
        return <SkeletonLoader type="card" count={3} />;
      case 'transactions':
        return <SkeletonLoader type="list" count={5} />;
      case 'reports':
        return <SkeletonLoader type="chart" count={1} />;
      case 'budgets':
        return <SkeletonLoader type="card" count={4} />;
      case 'accounts':
        return <SkeletonLoader type="card" count={3} />;
      case 'settings':
        return <SkeletonLoader type="card" count={6} />;
      default:
        return <SkeletonLoader type="card" count={3} />;
    }
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard transactions={transactionsHook.transactions} accounts={accounts.accounts} income={transactionsHook.totals.income} expense={transactionsHook.totals.expense} onNavigateToAccounts={() => setActiveScreen('accounts')} categories={categories} />;
      case 'transactions':
        return <TransactionList transactions={transactionsHook.transactions} deleteTransaction={transactionsHook.deleteTransaction} onEditTransaction={openEditModal} categories={categories} />;
      case 'reports':
        return <Reports transactions={transactionsHook.transactions} />;
      case 'budgets':
        return <Budgets transactions={transactionsHook.transactions} budgets={budgetsHook.budgets} addBudget={budgetsHook.addBudget} deleteBudget={budgetsHook.deleteBudget} categories={categories} />;
      case 'accounts':
        return <Accounts accounts={accounts.accounts} onAddAccount={accounts.addAccount} onUpdateAccount={accounts.updateAccount} onDeleteAccount={deleteAccount} onTransfer={handleTransferMoney} onAdjustBalance={adminHook.adjustAccountBalance} />;
      case 'settings':
        return <Settings isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} transactions={transactionsHook.transactions} budgets={budgetsHook.budgets} categories={categories} currency={currency} setCurrency={setCurrency} appPIN={appPIN} onEnablePIN={handleEnablePIN} onDisablePIN={handleDisablePINWithNotification} hasAdminPassword={!!adminHook.adminConfig} onSetupAdmin={() => adminHook.setShowAdminSetup(true)} onForgotPassword={() => adminHook.setShowPasswordRecovery(true)} onResetAllData={() => setShowResetDataModal(true)} onRestoreData={handleRestoreData} onShowToast={showToast} />;
      default:
        return <Dashboard transactions={transactionsHook.transactions} balance={transactionsHook.balance} income={transactionsHook.totals.income} expense={transactionsHook.totals.expense} onAdjustBalance={transactionsHook.adjustBalance} categories={categories} />;
    }
  };

  // Show lock screen if locked
  if (isLocked && appPIN) {
    return <LockScreen onUnlock={handleUnlock} correctPIN={appPIN} />;
  }

  return (
    <div className="h-screen flex flex-col text-text-primary dark:text-base-200 bg-base-200 dark:bg-gray-900">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      
      {showPINSetup && (
        <PINSetup onSetPIN={handleSetPINWithNotification} onCancel={() => setShowPINSetup(false)} />
      )}

      {adminHook.showAdminSetup && (
        <AdminSetup onComplete={adminHook.handleSetupAdmin} onCancel={() => adminHook.setShowAdminSetup(false)} />
      )}

      {adminHook.showPasswordRecovery && adminHook.adminConfig && (
        <PasswordRecovery 
          adminConfig={adminHook.adminConfig}
          onResetPassword={adminHook.handleResetPassword}
          onCancel={() => adminHook.setShowPasswordRecovery(false)}
        />
      )}

      <ResetDataModal
        isOpen={showResetDataModal}
        onClose={() => setShowResetDataModal(false)}
        onConfirmReset={handleResetAllData}
        adminConfig={adminHook.adminConfig || null}
      />
      
      <header className="p-4 pt-6 bg-base-200 dark:bg-gray-900 flex-shrink-0 relative">
         <div className="absolute top-4 right-4">
           <NotificationCenter
             notifications={notifications}
             onMarkAsRead={markAsRead}
             onMarkAllAsRead={markAllAsRead}
             onClearAll={clearAllNotifications}
           />
         </div>
         {activeScreen === 'dashboard' ? (
           <div className="text-center">
             <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-brand via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
               Ví Thông Minh
             </h1>
             <p className="text-sm text-text-secondary dark:text-gray-400 max-w-2xl mx-auto italic">
               💡 {DAILY_QUOTES[Math.floor((new Date().getTime() / (1000 * 60 * 60 * 24)) % DAILY_QUOTES.length)]}
             </p>
           </div>
         ) : (
           <h1 className="text-3xl font-bold text-center text-brand dark:text-brand-light">{screenTitles[activeScreen]}</h1>
         )}
      </header>
      
      <main className="flex-grow overflow-y-auto p-4">
        <Suspense fallback={getSkeletonFallback(activeScreen)}>
          {renderScreen()}
        </Suspense>
      </main>

      <BottomNav 
        activeScreen={activeScreen} 
        setActiveScreen={setActiveScreen}
        onAddClick={openAddModal}
      />

      {isModalOpen && (
        <TransactionModal 
          mode={modalMode}
          transaction={editingTransaction}
          accounts={accounts.accounts}
          onClose={closeModal} 
          onSaveTransaction={handleSaveTransaction}
          categories={categories} 
          onAddCategory={addCategory} 
        />
      )}
    </div>
  );
};

export default App;
