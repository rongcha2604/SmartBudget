
import React, { useMemo, useState } from 'react';
import { Transaction, Budget, Category, TransactionType, CategoryItem } from '../types';
import { Icon } from './Icon';

interface BudgetsProps {
  transactions: Transaction[];
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  deleteBudget: (id: string) => void;
  categories: CategoryItem[];
}

const ProgressBar: React.FC<{ value: number; max: number }> = ({ value, max }) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  let colorClass = 'bg-success';
  if (percentage > 90) {
    colorClass = 'bg-danger';
  } else if (percentage > 70) {
    colorClass = 'bg-yellow-400';
  }

  return (
    <div className="w-full bg-base-200 dark:bg-gray-700 rounded-full h-2.5">
      <div className={`${colorClass} h-2.5 rounded-full`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
    </div>
  );
};

const BudgetCard: React.FC<{ budget: Budget; spent: number; onDelete: () => void; categoryInfo?: CategoryItem }> = ({ budget, spent, onDelete, categoryInfo }) => {
    const remaining = budget.limit - spent;
    
    return (
        <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md space-y-2">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                    {categoryInfo && <Icon name={categoryInfo.icon} className="w-6 h-6 text-primary dark:text-secondary"/>}
                    <h3 className="font-bold text-lg">{budget.category}</h3>
                </div>
                <button onClick={onDelete} className="p-1 text-gray-400 hover:text-danger rounded-full hover:bg-danger/10">
                  <Icon name="delete" className="w-4 h-4" />
                </button>
            </div>
            <ProgressBar value={spent} max={budget.limit} />
            <div className="flex justify-between text-sm text-text-secondary dark:text-gray-400">
                <span>Đã chi: {spent.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</span>
                <span>Hạn mức: {budget.limit.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}</span>
            </div>
            <p className="text-right font-medium text-sm">
                {remaining >= 0 ? `${remaining.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })} còn lại` : `${Math.abs(remaining).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })} vượt mức`}
            </p>
        </div>
    );
};

const AddBudgetForm: React.FC<{ addBudget: (budget: Omit<Budget, 'id'>) => void, existingCategories: Category[], allCategories: CategoryItem[] }> = ({ addBudget, existingCategories, allCategories }) => {
  const availableCategories = allCategories.filter(c => c.type !== 'income' && !existingCategories.includes(c.name));
  const [category, setCategory] = useState<Category>(availableCategories.length > 0 ? availableCategories[0].name : '');
  const [limit, setLimit] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (category && limit && parseFloat(limit) > 0) {
      addBudget({ category, limit: parseFloat(limit) });
      setLimit('');
      const nextAvailable = allCategories.filter(c => c.type !== 'income' && !existingCategories.includes(c.name) && c.name !== category);
      if(nextAvailable.length > 0) {
        setCategory(nextAvailable[0].name);
      }
    }
  };

  if (availableCategories.length === 0) {
    return <p className="text-center text-sm text-text-secondary dark:text-gray-400 p-4 bg-base-100 dark:bg-gray-800 rounded-xl shadow-md">Tất cả các danh mục chi tiêu đã được đặt ngân sách.</p>
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 p-4 bg-base-100 dark:bg-gray-800 rounded-xl shadow-md">
      <select value={category} onChange={e => setCategory(e.target.value as Category)} className="flex-1 bg-base-200 dark:bg-gray-700 border-transparent rounded-md">
        {availableCategories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
      </select>
      <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="Hạn mức" className="w-24 bg-base-200 dark:bg-gray-700 border-transparent rounded-md"/>
      <button type="submit" className="bg-primary dark:bg-secondary text-white font-bold p-2 rounded-md"><Icon name="add" className="w-5 h-5"/></button>
    </form>
  )
}

const Budgets: React.FC<BudgetsProps> = ({ transactions, budgets, addBudget, deleteBudget, categories }) => {
  const monthlyExpenses = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      return t.type === TransactionType.EXPENSE && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
    });
  }, [transactions]);

  const expensesByCategory = useMemo(() => {
    return monthlyExpenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
  }, [monthlyExpenses]);
  
  const existingBudgetCategories = useMemo(() => budgets.map(b => b.category), [budgets]);
  
  const getCategoryInfo = (categoryName: string) => {
    return categories.find(c => c.name === categoryName);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Ngân sách tháng</h2>
       <AddBudgetForm addBudget={addBudget} existingCategories={existingBudgetCategories} allCategories={categories} />
      {budgets.length > 0 ? (
        <div className="space-y-4">
          {budgets.map(budget => (
            <BudgetCard key={budget.id} budget={budget} spent={expensesByCategory[budget.category] || 0} onDelete={() => deleteBudget(budget.id)} categoryInfo={getCategoryInfo(budget.category)}/>
          ))}
        </div>
      ) : (
        <p className="text-center text-text-secondary dark:text-gray-400 mt-8">Chưa có ngân sách nào. Thêm một ngân sách để bắt đầu theo dõi!</p>
      )}
    </div>
  );
};

export default React.memo(Budgets);
