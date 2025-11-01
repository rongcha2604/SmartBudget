import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Budget, Transaction, TransactionType, Category } from '../types';
import { INITIAL_BUDGETS } from '../constants';

interface UseBudgetsProps {
  showToast: (message: string, type: 'success' | 'warning' | 'danger' | 'info') => void;
  addNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const useBudgets = ({ showToast, addNotification }: UseBudgetsProps) => {
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', INITIAL_BUDGETS);

  const addBudget = useCallback((budget: Omit<Budget, 'id'>) => {
    setBudgets(prev => [{...budget, id: new Date().toISOString()}, ...prev]);
  }, [setBudgets]);
  
  const deleteBudget = useCallback((id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  }, [setBudgets]);

  const checkBudgetNotifications = useCallback((category: string, amount: number, type: TransactionType, transactions: Transaction[]) => {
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
  }, [budgets, showToast, addNotification]);

  return {
    budgets,
    setBudgets,
    addBudget,
    deleteBudget,
    checkBudgetNotifications,
  };
};

