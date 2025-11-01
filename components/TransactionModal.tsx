import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Transaction, TransactionType, Category, CategoryItem, TransactionModalMode, RecurringTransaction, Account } from '../types';
import { Icon } from './Icon';

interface TransactionModalProps {
  mode: TransactionModalMode;
  transaction?: Transaction;
  accounts: Account[];
  onClose: () => void;
  onSaveTransaction: (
    transaction: Omit<Transaction, 'id'>,
    id?: string,
    recurring?: Omit<RecurringTransaction, 'id' | 'transaction'>
  ) => void;
  categories: CategoryItem[];
  onAddCategory: (category: Category) => void;
}

// Custom Dropdown Component with Icons
const CategoryDropdown: React.FC<{
  categories: CategoryItem[];
  selectedCategory: Category;
  onSelect: (category: Category) => void;
}> = ({ categories, selectedCategory, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedCat = categories.find(c => c.name === selectedCategory) || categories[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 px-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl hover:border-brand hover:shadow-lg focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all duration-200"
      >
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
            style={{ backgroundColor: `${selectedCat.color}15` }}
          >
            <Icon 
              name={selectedCat.icon} 
              className="w-7 h-7"
              style={{ color: selectedCat.color }}
            />
          </div>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">{selectedCat.name}</span>
        </div>
        <Icon 
          name="close" 
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-0' : 'rotate-90'}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl max-h-96 overflow-y-auto z-50 animate-dropdownOpen">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                onSelect(cat.name);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-150 first:rounded-t-2xl last:rounded-b-2xl ${
                cat.name === selectedCategory ? 'bg-brand/5 dark:bg-brand/10' : ''
              }`}
            >
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
                style={{ backgroundColor: `${cat.color}15` }}
              >
                <Icon 
                  name={cat.icon} 
                  className="w-7 h-7"
                  style={{ color: cat.color }}
                />
              </div>
              <span className="text-lg font-semibold text-gray-900 dark:text-white text-left flex-1">{cat.name}</span>
              {cat.name === selectedCategory && (
                <div className="w-6 h-6 rounded-full bg-brand flex items-center justify-center">
                  <Icon name="check" className="w-4 h-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const TransactionModal: React.FC<TransactionModalProps> = ({ 
  mode, 
  transaction, 
  accounts, 
  onClose, 
  onSaveTransaction, 
  categories, 
  onAddCategory 
}) => {
  const [amount, setAmount] = useState(mode === 'edit' && transaction ? String(transaction.amount) : '');
  const [category, setCategory] = useState<Category>(mode === 'edit' && transaction ? transaction.category : 'Ăn uống');
  const [accountId, setAccountId] = useState<string>(mode === 'edit' && transaction ? transaction.accountId : (accounts[0]?.id || ''));
  const [date, setDate] = useState(mode === 'edit' && transaction ? transaction.date : new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState(mode === 'edit' && transaction ? transaction.note : '');
  const [type, setType] = useState<TransactionType>(mode === 'edit' && transaction ? transaction.type : TransactionType.EXPENSE);

  const filteredCategories = useMemo(() => {
    return categories.filter(c => 
      c.type === 'both' || 
      (type === TransactionType.EXPENSE && c.type === 'expense') ||
      (type === TransactionType.INCOME && c.type === 'income')
    );
  }, [categories, type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || Number(amount) <= 0) {
      alert("Vui lòng nhập số tiền hợp lệ.");
      return;
    }

    const transactionData: Omit<Transaction, 'id'> = {
      amount: Number(amount),
      category: category,
      date,
      note,
      type,
      accountId,
    };

    if (mode === 'edit' && transaction) {
      onSaveTransaction(transactionData, transaction.id);
    } else {
      onSaveTransaction(transactionData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 animate-fadeIn">
      <div className="bg-gray-50 dark:bg-gray-900 w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92vh] overflow-y-auto animate-slideUp shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-5 flex items-center justify-between z-10 sm:rounded-t-3xl rounded-t-3xl shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {mode === 'edit' ? 'Sửa giao dịch' : 'Thêm giao dịch'}
          </h2>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-all duration-200 active:scale-95"
          >
            <Icon name="close" className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Type Toggle */}
          <div className="flex gap-3 p-1.5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setType(TransactionType.EXPENSE)}
              className={`flex-1 py-3.5 px-5 rounded-xl font-bold text-base transition-all duration-200 ${
                type === TransactionType.EXPENSE
                  ? 'bg-gradient-to-br from-danger to-red-600 text-white shadow-lg shadow-danger/30 scale-[1.02]'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              💸 Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => setType(TransactionType.INCOME)}
              className={`flex-1 py-3.5 px-5 rounded-xl font-bold text-base transition-all duration-200 ${
                type === TransactionType.INCOME
                  ? 'bg-gradient-to-br from-success to-green-600 text-white shadow-lg shadow-success/30 scale-[1.02]'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              💰 Thu nhập
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 tracking-wide">
              Số tiền
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full text-4xl font-bold text-center py-5 px-6 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all duration-200 shadow-sm hover:shadow-md"
                autoFocus
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 text-3xl font-bold text-gray-400">₫</span>
            </div>
          </div>

          {/* Category Dropdown with Icons */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 tracking-wide">
              Danh mục
            </label>
            <CategoryDropdown
              categories={filteredCategories}
              selectedCategory={category}
              onSelect={setCategory}
            />
          </div>

          {/* Date Input */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 tracking-wide">
              Ngày
            </label>
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full py-4 px-5 pl-14 text-base font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all duration-200 shadow-sm hover:shadow-md"
              />
              <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icon name="calendar" className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Account Selection */}
          {accounts.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 tracking-wide">
                Tài khoản
              </label>
              <div className="relative">
                <select
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  className="w-full appearance-none py-4 px-5 pr-12 text-base font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} • {acc.balance.toLocaleString('vi-VN')}₫
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icon name="close" className="w-5 h-5 text-gray-400 rotate-90" />
                </div>
              </div>
            </div>
          )}

          {/* Note Input */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 tracking-wide">
              Ghi chú <span className="text-gray-400 text-xs font-normal">(tùy chọn)</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Thêm ghi chú..."
              rows={3}
              className="w-full py-4 px-5 text-base bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all duration-200 resize-none shadow-sm hover:shadow-md"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-5 bg-gradient-to-r from-brand via-brand-dark to-brand text-white font-bold text-lg rounded-2xl hover:shadow-2xl hover:shadow-brand/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            {mode === 'edit' ? '✏️ Cập nhật giao dịch' : '✨ Thêm giao dịch'}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { 
            opacity: 0; 
          }
          to { 
            opacity: 1; 
          }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(100%); 
          }
          to { 
            opacity: 1;
            transform: translateY(0); 
          }
        }
        @keyframes dropdownOpen {
          from { 
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn { 
          animation: fadeIn 0.2s ease-out; 
        }
        .animate-slideUp { 
          animation: slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); 
        }
        .animate-dropdownOpen { 
          animation: dropdownOpen 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); 
        }
      `}</style>
    </div>
  );
};

export default TransactionModal;
