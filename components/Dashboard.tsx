import React, { useMemo } from 'react';
import { Transaction, TransactionType, CategoryItem, Account } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Icon } from './Icon';

interface DashboardProps {
  transactions: Transaction[];
  accounts: Account[];
  income: number;
  expense: number;
  onNavigateToAccounts: () => void;
  categories: CategoryItem[];
}

const StatCard: React.FC<{ 
  title: string; 
  value: string; 
  subtitle: string;
  icon: import('./Icon').IconName;
  gradient: string;
  glassColor: string;
  bgColor: string;
  textColor: string;
}> = ({ title, value, subtitle, icon, gradient, glassColor, bgColor, textColor }) => {
  return (
    <div className={`${bgColor} p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02] border border-gray-300 dark:border-gray-600`}>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 bg-white/80 dark:bg-gray-800/80 rounded-xl">
          <Icon name={icon} className={`w-6 h-6 ${textColor}`} />
        </div>
      </div>
      <div className={textColor}>
        <p className="text-xs font-medium mb-1">{title}</p>
        <p className="text-2xl font-bold mb-1">{value}</p>
        <p className="text-xs opacity-80">{subtitle}</p>
      </div>
    </div>
  );
};

const RecentTransactionItem: React.FC<{ 
  transaction: Transaction;
  category: CategoryItem | undefined;
}> = ({ transaction, category }) => {
  const isIncome = transaction.type === TransactionType.INCOME;
  
  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${category?.color || '#6B7280'}20` }}
        >
          <Icon 
            name={(category?.icon || 'other') as any}
            className="w-5 h-5"
            style={{ color: category?.color || '#6B7280' }}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 dark:text-white truncate">{transaction.category}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(transaction.date).toLocaleDateString('vi-VN')}
            {transaction.note && ` • ${transaction.note}`}
          </p>
        </div>
      </div>
      <p className={`font-bold text-lg flex-shrink-0 ml-2 ${isIncome ? 'text-success' : 'text-danger'}`}>
        {isIncome ? '+' : '-'}{Math.abs(transaction.amount).toLocaleString('vi-VN')}₫
      </p>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  accounts, 
  income, 
  expense, 
  onNavigateToAccounts, 
  categories 
}) => {
  // Calculate total balance from all accounts
  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

  // Quick stats calculations
  const quickStats = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayTransactions = transactions.filter(t => new Date(t.date) >= today);
    const weekTransactions = transactions.filter(t => new Date(t.date) >= weekAgo);
    const monthTransactions = transactions.filter(t => new Date(t.date) >= monthStart);

    return {
      today: {
        count: todayTransactions.length,
        amount: todayTransactions.reduce((sum, t) => 
          sum + (t.type === TransactionType.INCOME ? t.amount : -t.amount), 0
        )
      },
      week: {
        count: weekTransactions.length,
        income: weekTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0),
        expense: weekTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0)
      },
      month: {
        count: monthTransactions.length,
        income: monthTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0),
        expense: monthTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0)
      }
    };
  }, [transactions]);

  // Spending trend (compare this month vs last month)
  const spendingTrend = useMemo(() => {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const thisMonthExpense = transactions
      .filter(t => t.type === TransactionType.EXPENSE && new Date(t.date) >= thisMonthStart)
      .reduce((sum, t) => sum + t.amount, 0);

    const lastMonthExpense = transactions
      .filter(t => t.type === TransactionType.EXPENSE && 
        new Date(t.date) >= lastMonthStart && 
        new Date(t.date) <= lastMonthEnd)
      .reduce((sum, t) => sum + t.amount, 0);

    const change = lastMonthExpense > 0 
      ? ((thisMonthExpense - lastMonthExpense) / lastMonthExpense) * 100 
      : 0;

    return { thisMonth: thisMonthExpense, lastMonth: lastMonthExpense, change };
  }, [transactions]);

  // Expense by category for pie chart
  const expenseByCategory = useMemo(() => {
    const data = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(data)
      .map(([name, value]) => ({ 
        name, 
        value, 
        color: categories.find(c => c.name === name)?.color || '#6B7280'
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, categories]);

  // Recent transactions (5 latest)
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  return (
    <div className="space-y-6 pb-6">
      {/* Main Balance Card */}
      <div 
        onClick={onNavigateToAccounts}
        className="bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 p-6 rounded-3xl shadow-md text-blue-900 dark:text-blue-100 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all duration-300"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">💰 Tổng số dư</p>
          <Icon name="wallet" className="w-6 h-6 text-blue-800 dark:text-blue-300" />
        </div>
        <p className="text-5xl font-extrabold mb-3 tracking-tight text-blue-800 dark:text-blue-300">
          {totalBalance.toLocaleString('vi-VN')}₫
        </p>
        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400">
          <span>Từ {accounts.length} tài khoản</span>
          <span>•</span>
          <span>👆 Nhấn để xem chi tiết</span>
        </div>
      </div>

      {/* Income & Expense Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02]">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-white/80 dark:bg-gray-800/80 rounded-xl">
              <Icon name="arrow-up" className="w-6 h-6 text-green-800 dark:text-green-300" />
            </div>
            <p className="text-xs font-medium text-green-700 dark:text-green-400">Tháng này</p>
          </div>
          <div className="text-green-900 dark:text-green-100">
            <p className="text-sm font-medium mb-1">💚 Tổng thu</p>
            <p className="text-3xl font-bold text-green-800 dark:text-green-300">{income.toLocaleString('vi-VN')}₫</p>
          </div>
        </div>

        <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02]">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-white/80 dark:bg-gray-800/80 rounded-xl">
              <Icon name="arrow-down" className="w-6 h-6 text-red-800 dark:text-red-300" />
            </div>
            <p className="text-xs font-medium text-red-700 dark:text-red-400">Tháng này</p>
          </div>
          <div className="text-red-900 dark:text-red-100">
            <p className="text-sm font-medium mb-1">💸 Tổng chi</p>
            <p className="text-3xl font-bold text-red-800 dark:text-red-300">{expense.toLocaleString('vi-VN')}₫</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="📅 Hôm nay"
          value={quickStats.today.count.toString()}
          subtitle={`${quickStats.today.amount >= 0 ? '+' : ''}${quickStats.today.amount.toLocaleString('vi-VN')}₫`}
          icon="calendar"
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
          glassColor="bg-blue-500/20 dark:bg-blue-500/30"
          bgColor="bg-blue-100 dark:bg-blue-900/30"
          textColor="text-blue-900 dark:text-blue-100"
        />
        <StatCard
          title="📊 Tuần này"
          value={quickStats.week.count.toString()}
          subtitle={`Chi: ${quickStats.week.expense.toLocaleString('vi-VN')}₫`}
          icon="transactions"
          gradient="bg-gradient-to-br from-purple-500 to-purple-600"
          glassColor="bg-purple-500/20 dark:bg-purple-500/30"
          bgColor="bg-purple-100 dark:bg-purple-900/30"
          textColor="text-purple-900 dark:text-purple-100"
        />
        <StatCard
          title="📈 So với tháng trước"
          value={`${spendingTrend.change > 0 ? '+' : ''}${spendingTrend.change.toFixed(1)}%`}
          subtitle={spendingTrend.change > 0 ? 'Chi nhiều hơn' : 'Tiết kiệm hơn'}
          icon={spendingTrend.change > 0 ? 'arrow-up' : 'arrow-down'}
          gradient={spendingTrend.change > 0 ? 'bg-gradient-to-br from-orange-500 to-red-500' : 'bg-gradient-to-br from-emerald-500 to-teal-500'}
          glassColor={spendingTrend.change > 0 ? 'bg-orange-500/20 dark:bg-orange-500/30' : 'bg-teal-500/20 dark:bg-teal-500/30'}
          bgColor={spendingTrend.change > 0 ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-teal-100 dark:bg-teal-900/30'}
          textColor={spendingTrend.change > 0 ? 'text-orange-900 dark:text-orange-100' : 'text-teal-900 dark:text-teal-100'}
        />
      </div>

      {/* Spending Distribution & Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">📊 Phân bổ chi tiêu</h2>
          {expenseByCategory.length > 0 ? (
            <div className="space-y-4">
              <div style={{ width: '100%', height: 220, minHeight: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      fill="#8884d8"
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                    >
                      {expenseByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => value.toLocaleString('vi-VN') + '₫'}/>
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-base font-bold fill-gray-900 dark:fill-white">
                      Tổng chi
                    </text>
                    <text x="50%" y="50%" dy={22} textAnchor="middle" dominantBaseline="middle" className="text-xs fill-gray-600 dark:fill-gray-400">
                      {expense.toLocaleString('vi-VN')}₫
                    </text>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {expenseByCategory.slice(0, 5).map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }}></div>
                      <span className="truncate text-gray-900 dark:text-white font-medium">{entry.name}</span>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white flex-shrink-0 ml-2">
                      {((entry.value / expense) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10 text-sm">
              Chưa có dữ liệu chi tiêu
            </p>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">🕐 Giao dịch gần đây</h2>
            <button className="text-sm font-semibold text-brand hover:text-brand-dark dark:text-brand-light transition-colors">
              Xem tất cả →
            </button>
          </div>
          {recentTransactions.length > 0 ? (
            <div className="space-y-1">
              {recentTransactions.map(transaction => (
                <RecentTransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  category={categories.find(c => c.name === transaction.category)}
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10 text-sm">
              Chưa có giao dịch nào
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Dashboard);
