import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Icon } from './Icon';

interface ReportsProps {
  transactions: Transaction[];
}

const Reports: React.FC<ReportsProps> = ({ transactions }) => {
  const [days, setDays] = useState(7);
  const [chartView, setChartView] = useState<'bar' | 'line' | 'area' | 'pie'>('bar');

  const filteredTransactions = useMemo(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);
    return transactions.filter(t => new Date(t.date) >= startDate && new Date(t.date) <= endDate);
  }, [transactions, days]);

  const chartData = useMemo(() => {
    const dataByDay: Record<string, { income: number; expense: number }> = {};
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dataByDay[key] = { income: 0, expense: 0 };
    }

    filteredTransactions.forEach(t => {
      const key = new Date(t.date).toISOString().split('T')[0];
      if (dataByDay[key]) {
        if (t.type === TransactionType.INCOME) {
          dataByDay[key].income += t.amount;
        } else {
          dataByDay[key].expense += t.amount;
        }
      }
    });
    
    return Object.entries(dataByDay)
      .map(([date, values]) => ({
        name: new Date(date).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }),
        ...values,
      }))
      .reverse();
  }, [filteredTransactions, days]);

  // Spending by category for Pie chart
  const spendingByCategory = useMemo(() => {
    const categoryMap: Record<string, number> = {};
    
    filteredTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
      });
    
    return Object.entries(categoryMap)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  // Financial Health Score
  const financialScore = useMemo(() => {
    const totalIncome = filteredTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
    
    if (totalIncome === 0) return 0;
    
    const savingsRate = ((totalIncome - totalExpense) / totalIncome) * 100;
    const score = Math.max(0, Math.min(100, 50 + savingsRate));
    
    return Math.round(score);
  }, [filteredTransactions]);

  const getScoreLabel = (score: number) => {
    if (score >= 70) return '🎉 Xuất sắc';
    if (score >= 40) return '👍 Trung bình';
    return '⚠️ Cần cải thiện';
  };

  const savingsRate = useMemo(() => {
    const totalIncome = filteredTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
    return totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;
  }, [filteredTransactions]);

  const COLORS = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#6366F1', '#14B8A6'];

  return (
    <div className="space-y-6">
      {/* Financial Health Score */}
      <div className="bg-gradient-to-br from-brand to-secondary p-6 rounded-xl shadow-lg text-white">
        <h3 className="text-lg font-semibold mb-2">💰 Điểm Sức Khỏe Tài Chính</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-5xl font-bold">{financialScore}</div>
            <div className="text-sm opacity-90 mt-1">{getScoreLabel(financialScore)}</div>
          </div>
          <div className="text-right">
            <div className="text-sm opacity-75">Tỷ lệ tiết kiệm</div>
            <div className="text-2xl font-semibold">{savingsRate}%</div>
          </div>
        </div>
        <div className="mt-4 h-2 bg-white/30 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white rounded-full transition-all duration-500" 
            style={{ width: `${financialScore}%` }}
          ></div>
        </div>
      </div>

      {/* Chart Type Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setChartView('bar')}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${chartView === 'bar' ? 'bg-brand text-white shadow-md' : 'bg-base-200 dark:bg-gray-700 hover:bg-base-300'}`}
        >
          📊 Cột
        </button>
        <button
          onClick={() => setChartView('line')}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${chartView === 'line' ? 'bg-brand text-white shadow-md' : 'bg-base-200 dark:bg-gray-700 hover:bg-base-300'}`}
        >
          📈 Đường
        </button>
        <button
          onClick={() => setChartView('area')}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${chartView === 'area' ? 'bg-brand text-white shadow-md' : 'bg-base-200 dark:bg-gray-700 hover:bg-base-300'}`}
        >
          📉 Vùng
        </button>
        <button
          onClick={() => setChartView('pie')}
          className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${chartView === 'pie' ? 'bg-brand text-white shadow-md' : 'bg-base-200 dark:bg-gray-700 hover:bg-base-300'}`}
        >
          🥧 Tròn
        </button>
      </div>

      {/* Charts */}
      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-2xl shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {chartView === 'bar' && '📊 Biểu đồ cột'}
            {chartView === 'line' && '📈 Biểu đồ đường'}
            {chartView === 'area' && '📉 Biểu đồ vùng'}
            {chartView === 'pie' && '🥧 Biểu đồ tròn'}
          </h2>
          
          {chartView !== 'pie' && (
            <div className="flex bg-base-200 dark:bg-gray-700 p-1 rounded-full">
              {[7, 30, 90].map(d => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-4 py-1 rounded-full font-semibold transition-colors ${days === d ? 'bg-primary text-white' : 'text-text-secondary'}`}
                >
                  {d}d
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            {chartView === 'bar' && (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#718096' }}/>
                <YAxis tick={{ fill: '#718096' }} tickFormatter={(value: number) => new Intl.NumberFormat('vi-VN', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                <Tooltip
                  formatter={(value: number) => value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                  cursor={{fill: 'rgba(128,128,128,0.1)'}}
                  contentStyle={{ backgroundColor: '#1A202C', border: 'none', borderRadius: '10px' }}
                />
                <Legend />
                <Bar dataKey="income" fill="#48BB78" name="Thu nhập" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#F56565" name="Chi tiêu" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}

            {chartView === 'line' && (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#718096' }} />
                <YAxis tick={{ fill: '#718096' }} tickFormatter={(value: number) => new Intl.NumberFormat('vi-VN', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                <Tooltip
                  formatter={(value: number) => value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                  contentStyle={{ backgroundColor: '#1A202C', border: 'none', borderRadius: '10px' }}
                />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#48BB78" strokeWidth={3} name="Thu nhập" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="expense" stroke="#F56565" strokeWidth={3} name="Chi tiêu" dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            )}

            {chartView === 'area' && (
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.2)" />
                <XAxis dataKey="name" tick={{ fill: '#718096' }} />
                <YAxis tick={{ fill: '#718096' }} tickFormatter={(value: number) => new Intl.NumberFormat('vi-VN', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                <Tooltip
                  formatter={(value: number) => value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                  contentStyle={{ backgroundColor: '#1A202C', border: 'none', borderRadius: '10px' }}
                />
                <Legend />
                <Area type="monotone" dataKey="income" stroke="#48BB78" fill="#48BB78" fillOpacity={0.6} name="Thu nhập" />
                <Area type="monotone" dataKey="expense" stroke="#F56565" fill="#F56565" fillOpacity={0.6} name="Chi tiêu" />
              </AreaChart>
            )}

            {chartView === 'pie' && spendingByCategory.length > 0 && (
              <PieChart>
                <Pie
                  data={spendingByCategory}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.category}: ${((entry.amount / spendingByCategory.reduce((sum, item) => sum + item.amount, 0)) * 100).toFixed(1)}%`}
                  labelLine={{ stroke: '#718096', strokeWidth: 1 }}
                >
                  {spendingByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                  contentStyle={{ backgroundColor: '#1A202C', border: 'none', borderRadius: '10px' }}
                />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>

        {chartView === 'pie' && spendingByCategory.length === 0 && (
          <p className="text-center text-text-secondary dark:text-gray-400 py-20">
            Chưa có dữ liệu chi tiêu để hiển thị
          </p>
        )}
      </div>
      
    </div>
  );
};

export default React.memo(Reports);
