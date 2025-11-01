import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction, Budget, Screen, TransactionType, CategoryItem, Category, Toast, TransactionModalMode, SavingsGoal, RecurringTransaction, Currency, Notification, Account, AdminConfig } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { INITIAL_TRANSACTIONS, INITIAL_BUDGETS, CATEGORIES, INITIAL_ACCOUNTS, DAILY_QUOTES } from './constants';
import { BackupData } from './utils/backup';
import { shouldCreateTransaction, generateTransaction, calculateNextOccurrence } from './services/recurringService';
import { formatCurrency as formatCurrencyUtil } from './utils/currency';
import { hashPassword, verifyPassword } from './utils/encryption';
import { autoBackup } from './utils/backup';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import Reports from './components/Reports';
import Budgets from './components/Budgets';
import Settings from './components/Settings';
import Accounts from './components/Accounts';
import TransactionModal from './components/TransactionModal';
import { ToastContainer } from './components/Toast';
import { NotificationCenter } from './components/NotificationCenter';
import { LockScreen } from './components/LockScreen';
import { PINSetup } from './components/PINSetup';
import { AdminSetup } from './components/AdminSetup';
import { PasswordRecovery } from './components/PasswordRecovery';
import { ResetDataModal } from './components/ResetDataModal';

const App: React.FC = () => {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', INITIAL_BUDGETS);
  const [categories, setCategories] = useLocalStorage<CategoryItem[]>('categories', CATEGORIES);
  const [goals, setGoals] = useLocalStorage<SavingsGoal[]>('savingsGoals', []);
  const [recurringTransactions, setRecurringTransactions] = useLocalStorage<RecurringTransaction[]>('recurringTransactions', []);
  const [accounts, setAccounts] = useLocalStorage<Account[]>('accounts', INITIAL_ACCOUNTS);
  const [currency, setCurrency] = useLocalStorage<Currency>('currency', 'VND');
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<TransactionModalMode>('add');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
  const [isDarkMode, setIsDarkMode] = useLocalStorage('darkMode', false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('notifications', []);
  const [appPIN, setAppPIN] = useLocalStorage<string | null>('appPIN', null);
  const [adminConfig, setAdminConfig] = useLocalStorage<AdminConfig | null>('adminConfig', null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showPINSetup, setShowPINSetup] = useState(false);
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [showPasswordRecovery, setShowPasswordRecovery] = useState(false);
  const [showResetDataModal, setShowResetDataModal] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Check if app should be locked on mount
  useEffect(() => {
    if (appPIN) {
      setIsLocked(true);
    }
  }, []); // Only run on mount

  // Auto backup check on mount (after 7 days)
  useEffect(() => {
    // Only run auto backup check once on mount
    autoBackup(
      transactions,
      budgets,
      categories,
      (message) => {
        showToast(`💾 ${message}`, 'info');
      },
      (error) => {
        console.error('Auto backup failed:', error);
        // Don't show error toast for auto backup (silent failure)
      }
    );
  }, []); // Only run on mount

  // PIN Lock when app is minimized or closed
  useEffect(() => {
    if (!appPIN) return; // Only lock if PIN is set

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // App is hidden (tab switched, minimized, or app sent to background)
        setIsLocked(true);
      }
    };

    const handleBeforeUnload = () => {
      // App is being closed (before tab/window closes)
      setIsLocked(true);
    };

    // Listen to visibility changes (tab switched, minimized, backgrounded)
    // This covers: switching tabs, minimizing window, switching apps
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Listen to beforeunload (closing tab/window)
    window.addEventListener('beforeunload', handleBeforeUnload);

    // For mobile apps (Capacitor), also listen to app state changes
    // This will be handled by Capacitor if needed in the future

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [appPIN]); // Re-run if PIN changes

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
          const nextOccurrence = calculateNextOccurrence(today, recurring.frequency);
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
  }, [recurringTransactions]); // eslint-disable-line react-hooks/exhaustive-deps

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: new Date().toISOString() };
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Update account balance
    updateAccountBalance(transaction.accountId, transaction.amount, transaction.type);
    
    checkBudgetNotifications(transaction.category, transaction.amount, transaction.type);
    showToast('Đã thêm giao dịch thành công!', 'success');
  };

  const updateAccountBalance = (accountId: string, amount: number, type: TransactionType) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.id === accountId) {
        const change = type === TransactionType.INCOME ? amount : -amount;
        return { ...acc, balance: acc.balance + change };
      }
      return acc;
    }));
  };

  const updateTransaction = (transaction: Omit<Transaction, 'id'>, id: string) => {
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
  };

  const deleteTransaction = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      // Reverse account balance
      const reverseType = transaction.type === TransactionType.INCOME ? TransactionType.EXPENSE : TransactionType.INCOME;
      updateAccountBalance(transaction.accountId, transaction.amount, reverseType);
    }
    
    setTransactions(prev => prev.filter(t => t.id !== id));
    showToast('Đã xóa giao dịch!', 'info');
  };
  
  const addBudget = (budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => [{...budget, id: new Date().toISOString()}, ...prev]);
  }
  
  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  }
  
  const addCategory = (category: Category) => {
    const newCategory: CategoryItem = {
      name: category,
      icon: 'other',
      type: 'both',
      color: '#A855F7' // Default color for new categories
    };
    if (!categories.some(c => c.name.toLowerCase() === category.toLowerCase())) {
       setCategories(prev => [...prev, newCategory]);
    }
  };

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

  const adjustBalance = (newBalanceValue: number) => {
    const difference = newBalanceValue - balance;
    if (difference === 0) return;

    const transaction: Omit<Transaction, 'id'> = {
        amount: Math.abs(difference),
        category: 'Điều chỉnh số dư',
        date: new Date().toISOString().split('T')[0],
        note: 'Cập nhật số dư thủ công',
        type: difference > 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
    };
    const newTransaction = { ...transaction, id: new Date().toISOString() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const showToast = (message: string, type: Toast['type']) => {
    const newToast: Toast = {
      id: Date.now().toString(),
      message,
      type,
    };
    setToasts(prev => [...prev, newToast]);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addNotification = (title: string, message: string, type: Notification['type']) => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const handleSetPIN = (pin: string) => {
    setAppPIN(pin);
    setShowPINSetup(false);
    showToast('✅ Đã thiết lập mã PIN bảo mật!', 'success');
    addNotification('🔒 Bảo mật đã kích hoạt', 'Ứng dụng của bạn giờ được bảo vệ bằng mã PIN.', 'success');
  };

  const handleUnlock = () => {
    setIsLocked(false);
  };

  const handleDisablePIN = () => {
    setAppPIN(null);
    showToast('🔓 Đã tắt mã PIN bảo mật', 'info');
  };

  const handleEnablePIN = () => {
    setShowPINSetup(true);
  };

  const checkBudgetNotifications = (category: string, amount: number, type: TransactionType) => {
    if (type !== TransactionType.EXPENSE) return;

    const budget = budgets.find(b => b.category === category);
    if (!budget) return;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyExpenses = transactions.filter(t => {
      const tDate = new Date(t.date);
      return t.type === TransactionType.EXPENSE && 
             t.category === category && 
             tDate.getMonth() === currentMonth && 
             tDate.getFullYear() === currentYear;
    });

    const totalSpent = monthlyExpenses.reduce((acc, t) => acc + Number(t.amount), 0) + amount;
    const percentage = (totalSpent / budget.limit) * 100;

    if (percentage >= 100) {
      showToast(`⚠️ Đã vượt ngân sách "${category}"! (${percentage.toFixed(0)}%)`, 'danger');
      addNotification(
        '🚨 Vượt ngân sách!',
        `Bạn đã chi ${totalSpent.toLocaleString('vi-VN')}₫ cho ${category}, vượt ${(percentage - 100).toFixed(0)}% ngân sách.`,
        'danger'
      );
    } else if (percentage >= 90) {
      showToast(`⚠️ Sắp vượt ngân sách "${category}" (${percentage.toFixed(0)}%)`, 'danger');
      addNotification(
        '⚠️ Cảnh báo ngân sách',
        `Bạn đã chi ${percentage.toFixed(0)}% ngân sách ${category}. Còn ${(budget.limit - totalSpent).toLocaleString('vi-VN')}₫.`,
        'warning'
      );
    } else if (percentage >= 70) {
      showToast(`Đã dùng ${percentage.toFixed(0)}% ngân sách "${category}"`, 'warning');
      addNotification(
        '💡 Nhắc nhở ngân sách',
        `Bạn đã chi ${percentage.toFixed(0)}% ngân sách ${category} trong tháng này.`,
        'info'
      );
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setEditingTransaction(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (transaction: Transaction) => {
    setModalMode('edit');
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (
    transaction: Omit<Transaction, 'id'>,
    id?: string,
    recurring?: Omit<RecurringTransaction, 'id' | 'transaction'>
  ) => {
    if (modalMode === 'edit' && id) {
      updateTransaction(transaction, id);
    } else {
      addTransaction(transaction);
      
      // If recurring config provided, save it
      if (recurring) {
        const newRecurring: RecurringTransaction = {
          ...recurring,
          id: `rec-${Date.now()}`,
          transaction,
        };
        setRecurringTransactions(prev => [newRecurring, ...prev]);
        showToast(`Đã thiết lập giao dịch lặp lại ${recurring.frequency === 'daily' ? 'hàng ngày' : recurring.frequency === 'weekly' ? 'hàng tuần' : recurring.frequency === 'monthly' ? 'hàng tháng' : 'hàng năm'}`, 'success');
      }
    }
  };

  const handleRestoreData = (data: BackupData) => {
    setTransactions(data.transactions);
    setBudgets(data.budgets);
    setCategories(data.categories);
  };

  const addGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    setGoals(prev => [{ ...goal, id: new Date().toISOString() }, ...prev]);
    showToast('Đã thêm mục tiêu tiết kiệm!', 'success');
  };

  const updateGoal = (id: string, updates: Partial<SavingsGoal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
    if (updates.currentAmount) {
      const goal = goals.find(g => g.id === id);
      if (goal && (goal.currentAmount + (updates.currentAmount - goal.currentAmount)) >= goal.targetAmount) {
        showToast('🎉 Chúc mừng! Bạn đã hoàn thành mục tiêu!', 'success');
      }
    }
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
    showToast('Đã xóa mục tiêu!', 'info');
  };

  // Account management functions
  const addAccount = (account: Omit<Account, 'id' | 'balance'>) => {
    const newAccount: Account = {
      ...account,
      id: `acc-${Date.now()}`,
      balance: 0,
    };
    setAccounts(prev => [...prev, newAccount]);
    showToast(`Đã thêm tài khoản "${account.name}"!`, 'success');
  };

  const updateAccount = (id: string, account: Omit<Account, 'id' | 'balance'>) => {
    setAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...account } : acc));
    showToast('Đã cập nhật tài khoản!', 'success');
  };

  const deleteAccount = (id: string) => {
    const account = accounts.find(a => a.id === id);
    const hasTransactions = transactions.some(t => t.accountId === id);
    
    if (hasTransactions) {
      showToast('Không thể xóa tài khoản có giao dịch!', 'danger');
      return;
    }
    
    setAccounts(prev => prev.filter(a => a.id !== id));
    showToast(`Đã xóa tài khoản "${account?.name}"!`, 'info');
  };

  const transferMoney = (fromAccountId: string, toAccountId: string, amount: number, note: string) => {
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

    setTransactions(prev => [incomeTransaction, expenseTransaction, ...prev]);
    
    // Update balances
    setAccounts(prev => prev.map(acc => {
      if (acc.id === fromAccountId) return { ...acc, balance: acc.balance - amount };
      if (acc.id === toAccountId) return { ...acc, balance: acc.balance + amount };
      return acc;
    }));

    showToast('Chuyển tiền thành công!', 'success');
  };

  // Admin functions
  const handleSetupAdmin = (password: string, securityQuestion: string, securityAnswer: string) => {
    const config: AdminConfig = {
      passwordHash: hashPassword(password),
      securityQuestion,
      securityAnswer: securityAnswer.toLowerCase(),
    };
    setAdminConfig(config);
    setShowAdminSetup(false);
    showToast('✅ Đã thiết lập mật khẩu Admin!', 'success');
    addNotification('👑 Admin đã được thiết lập', 'Bạn có thể điều chỉnh số dư tài khoản trong tab Tài khoản.', 'success');
  };

  const handleResetPassword = (newPassword: string) => {
    if (!adminConfig) return;
    const newConfig: AdminConfig = {
      ...adminConfig,
      passwordHash: hashPassword(newPassword),
    };
    setAdminConfig(newConfig);
    setShowPasswordRecovery(false);
    showToast('✅ Đã đặt lại mật khẩu Admin!', 'success');
  };

  const adjustAccountBalance = (accountId: string, newBalance: number, password: string, note: string) => {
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
  };

  const handleResetAllData = () => {
    // Clear ALL data completely (empty arrays)
    setTransactions([]); // ✅ XÓA HẾT giao dịch
    setBudgets([]); // ✅ XÓA HẾT ngân sách
    setCategories(CATEGORIES); // Giữ lại categories (cần thiết cho app)
    setGoals([]); // ✅ XÓA HẾT mục tiêu
    setAccounts(INITIAL_ACCOUNTS); // Reset về 3 tài khoản ban đầu (Cash, Bank, Momo) với số dư 0
    setRecurringTransactions([]); // ✅ XÓA HẾT giao dịch định kỳ
    setNotifications([]); // ✅ XÓA HẾT thông báo
    showToast('✅ Đã xóa toàn bộ dữ liệu!', 'success');
    setShowResetDataModal(false);
  };
  
  const screenTitles: Record<Screen, string> = {
    dashboard: "Tổng Quan",
    transactions: "Lịch Sử Giao Dịch",
    reports: "Báo Cáo & Phân Tích",
    budgets: "Quản Lý Ngân Sách",
    accounts: "Tài Khoản",
    settings: "Cài Đặt"
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard transactions={transactions} accounts={accounts} income={totals.income} expense={totals.expense} onNavigateToAccounts={() => setActiveScreen('accounts')} categories={categories} />;
      case 'transactions':
        return <TransactionList transactions={transactions} deleteTransaction={deleteTransaction} onEditTransaction={openEditModal} categories={categories} />;
      case 'reports':
        return <Reports transactions={transactions} />;
      case 'budgets':
        return <Budgets transactions={transactions} budgets={budgets} addBudget={addBudget} deleteBudget={deleteBudget} categories={categories} />;
      case 'accounts':
        return <Accounts accounts={accounts} onAddAccount={addAccount} onUpdateAccount={updateAccount} onDeleteAccount={deleteAccount} onTransfer={transferMoney} onAdjustBalance={adjustAccountBalance} />;
      case 'settings':
        return <Settings isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} transactions={transactions} budgets={budgets} categories={categories} currency={currency} setCurrency={setCurrency} appPIN={appPIN} onEnablePIN={handleEnablePIN} onDisablePIN={handleDisablePIN} hasAdminPassword={!!adminConfig} onSetupAdmin={() => setShowAdminSetup(true)} onForgotPassword={() => setShowPasswordRecovery(true)} onResetAllData={() => setShowResetDataModal(true)} onRestoreData={handleRestoreData} onShowToast={showToast} />;
      default:
        return <Dashboard transactions={transactions} balance={balance} income={totals.income} expense={totals.expense} onAdjustBalance={adjustBalance} categories={categories} />;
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
        <PINSetup onSetPIN={handleSetPIN} onCancel={() => setShowPINSetup(false)} />
      )}

      {showAdminSetup && (
        <AdminSetup onComplete={handleSetupAdmin} onCancel={() => setShowAdminSetup(false)} />
      )}

      {showPasswordRecovery && adminConfig && (
        <PasswordRecovery 
          adminConfig={adminConfig}
          onResetPassword={handleResetPassword}
          onCancel={() => setShowPasswordRecovery(false)}
        />
      )}

      <ResetDataModal
        isOpen={showResetDataModal}
        onClose={() => setShowResetDataModal(false)}
        onConfirmReset={handleResetAllData}
        adminConfig={adminConfig}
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
        {renderScreen()}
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
          accounts={accounts}
          onClose={() => setIsModalOpen(false)} 
          onSaveTransaction={handleSaveTransaction}
          categories={categories} 
          onAddCategory={addCategory} 
        />
      )}
    </div>
  );
};

export default App;

