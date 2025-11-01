import React, { useState, useRef, useMemo } from 'react';
import { Transaction, TransactionType, CategoryItem } from '../types';
import { Icon } from './Icon';

interface TransactionListProps {
  transactions: Transaction[];
  deleteTransaction: (id: string) => void;
  onEditTransaction: (transaction: Transaction) => void;
  categories: CategoryItem[];
}

const TransactionItem: React.FC<{ transaction: Transaction; onDelete: () => void; onEdit: () => void; categoryInfo?: CategoryItem }> = ({ transaction, onDelete, onEdit, categoryInfo }) => {
  const isIncome = transaction.type === TransactionType.INCOME;
  const [translateX, setTranslateX] = useState(0);
  const touchStartX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touchCurrentX = e.touches[0].clientX;
    const diffX = touchCurrentX - touchStartX.current;
    if (diffX < 0) { // Only allow swiping left
      setTranslateX(Math.max(diffX, -160)); // Limit swipe to 160px (2 buttons)
    }
  };

  const handleTouchEnd = () => {
    if (translateX < -80) { // If swiped more than half way
      setTranslateX(-160);
    } else {
      setTranslateX(0);
    }
  };

  const handleDelete = () => {
    onDelete();
    setTranslateX(0);
  };

  const handleEdit = () => {
    onEdit();
    setTranslateX(0);
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute top-0 right-0 h-full w-40 flex">
        <div 
          className="w-20 bg-primary dark:bg-secondary flex items-center justify-center cursor-pointer"
          onClick={handleEdit}
        >
          <Icon name="edit" className="w-6 h-6 text-white" />
        </div>
        <div 
          className="w-20 bg-danger flex items-center justify-center cursor-pointer"
          onClick={handleDelete}
        >
          <Icon name="delete" className="w-6 h-6 text-white" />
        </div>
      </div>
      <div
        className="flex items-center p-3 bg-base-100 dark:bg-gray-800 rounded-lg shadow-sm transition-transform duration-200 ease-in-out cursor-pointer"
        style={{ transform: `translateX(${translateX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={onEdit}
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mr-4" style={{backgroundColor: `${categoryInfo?.color}20`}}>
          {categoryInfo && <Icon name={categoryInfo.icon} className="w-5 h-5" style={{color: categoryInfo.color}} />}
        </div>
        <div className="flex-grow">
          <p className="font-bold text-text-primary dark:text-white">{transaction.category}</p>
          <p className="text-sm text-text-secondary dark:text-gray-400">{transaction.note || 'Không có ghi chú'}</p>
        </div>
        <div className="text-right">
          <p className={`font-bold ${isIncome ? 'text-success' : 'text-danger'}`}>
            {isIncome ? '+' : '-'} {Number(transaction.amount).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
          </p>
          <p className="text-xs text-text-secondary dark:text-gray-400">{new Date(transaction.date).toLocaleDateString('vi-VN')}</p>
        </div>
      </div>
    </div>
  );
};

const TransactionList: React.FC<TransactionListProps> = ({ transactions, deleteTransaction, onEditTransaction, categories }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | TransactionType>('all');
    const [filterCategory, setFilterCategory] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

    const getCategoryInfo = (categoryName: string): CategoryItem => {
      return categories.find(c => c.name === categoryName) || { name: categoryName, icon: 'other', type: 'both', color: '#6B7280' };
    };

    const filteredTransactions = useMemo(() => {
      let result = [...transactions];

      // Search filter
      if (searchQuery) {
        result = result.filter(t => 
          t.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.amount.toString().includes(searchQuery)
        );
      }

      // Type filter
      if (filterType !== 'all') {
        result = result.filter(t => t.type === filterType);
      }

      // Category filter
      if (filterCategory !== 'all') {
        result = result.filter(t => t.category === filterCategory);
      }

      // Sort
      if (sortBy === 'date') {
        result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } else {
        result.sort((a, b) => Number(b.amount) - Number(a.amount));
      }

      return result;
    }, [transactions, searchQuery, filterType, filterCategory, sortBy]);

    const groupedTransactions = filteredTransactions.reduce((acc, t) => {
        const date = new Date(t.date).toDateString();
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(t);
        return acc;
    }, {} as Record<string, Transaction[]>);

    const sortedDates = Object.keys(groupedTransactions).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());

    const uniqueCategories = Array.from(new Set(transactions.map(t => t.category)));

  return (
    <div className="space-y-4">
      {/* Search & Filter UI */}
      <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-sm space-y-3">
        {/* Search box */}
        <div className="relative">
          <Icon name="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm giao dịch..."
            className="w-full pl-10 pr-4 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg focus:ring-2 focus:ring-brand"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {/* Type filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as typeof filterType)}
            className="px-3 py-1.5 text-sm bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
          >
            <option value="all">Tất cả</option>
            <option value={TransactionType.INCOME}>Thu nhập</option>
            <option value={TransactionType.EXPENSE}>Chi tiêu</option>
          </select>

          {/* Category filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 text-sm bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
          >
            <option value="all">Tất cả danh mục</option>
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-1.5 text-sm bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
          >
            <option value="date">Sắp xếp: Ngày</option>
            <option value="amount">Sắp xếp: Số tiền</option>
          </select>

          {/* Clear filters */}
          {(searchQuery || filterType !== 'all' || filterCategory !== 'all' || sortBy !== 'date') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterType('all');
                setFilterCategory('all');
                setSortBy('date');
              }}
              className="px-3 py-1.5 text-sm bg-danger text-white rounded-lg hover:opacity-90"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Results count */}
        <p className="text-sm text-text-secondary dark:text-gray-400">
          Hiển thị {filteredTransactions.length} / {transactions.length} giao dịch
        </p>
      </div>

      {/* Transaction list */}
      {filteredTransactions.length === 0 ? (
        <p className="text-center text-text-secondary dark:text-gray-400 mt-8">
          {transactions.length === 0 ? 'Chưa có giao dịch nào. Thêm một giao dịch để bắt đầu!' : 'Không tìm thấy giao dịch nào phù hợp.'}
        </p>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => (
            <div key={date}>
              <h2 className="text-lg font-semibold text-text-secondary dark:text-gray-400 mb-2 sticky top-0 bg-base-200/80 dark:bg-gray-900/80 backdrop-blur-sm py-2">
                {new Date(date).toLocaleString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h2>
              <div className="space-y-3">
                {groupedTransactions[date].map(transaction => (
                  <TransactionItem 
                    key={transaction.id} 
                    transaction={transaction} 
                    onDelete={() => deleteTransaction(transaction.id)}
                    onEdit={() => onEditTransaction(transaction)}
                    categoryInfo={getCategoryInfo(transaction.category)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(TransactionList);