import React, { useState } from 'react';
import { Account } from '../types';
import { Icon } from './Icon';

interface AdjustBalanceModalProps {
  account: Account;
  onAdjust: (accountId: string, newBalance: number, password: string, note: string) => void;
  onCancel: () => void;
}

export const AdjustBalanceModal: React.FC<AdjustBalanceModalProps> = ({
  account,
  onAdjust,
  onCancel,
}) => {
  const [newBalance, setNewBalance] = useState(account.balance.toString());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const difference = Number(newBalance) - account.balance;
  const isIncrease = difference > 0;
  const isDecrease = difference < 0;

  const handleSubmit = () => {
    if (!password) {
      setError('Vui lòng nhập mật khẩu admin!');
      return;
    }

    if (newBalance === '' || isNaN(Number(newBalance))) {
      setError('Số dư không hợp lệ!');
      return;
    }

    if (difference === 0) {
      setError('Số dư mới phải khác số dư hiện tại!');
      return;
    }

    // Auto-generate note
    const autoNote = `Điều chỉnh số dư tài khoản ${account.name}`;
    onAdjust(account.id, Number(newBalance), password, autoNote);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[999] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-slideUp">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-brand via-brand-dark to-purple-600 p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
          
          <button 
            onClick={onCancel} 
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors z-10"
          >
            <Icon name="close" className="w-5 h-5" />
          </button>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                style={{ backgroundColor: account.color }}
              >
                <Icon name={account.icon as any} className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Điều chỉnh số dư</h2>
                <p className="text-white/80 text-sm">{account.name}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Current Balance Card */}
          <div className="bg-gradient-to-br from-base-200 to-base-100 dark:from-gray-700 dark:to-gray-800 p-4 rounded-2xl">
            <p className="text-sm text-text-secondary dark:text-gray-400 mb-1">Số dư hiện tại</p>
            <p className="text-3xl font-bold text-text-primary dark:text-white">
              {account.balance.toLocaleString('vi-VN')}₫
            </p>
          </div>

          {/* New Balance Input */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary dark:text-white">
              Số dư mới
            </label>
            <div className="relative">
              <input
                type="number"
                value={newBalance}
                onChange={(e) => {
                  setNewBalance(e.target.value);
                  setError('');
                }}
                placeholder="Nhập số dư mới"
                className="w-full px-4 py-3 text-lg font-semibold border-2 border-base-300 dark:border-gray-600 rounded-xl bg-base-100 dark:bg-gray-700 focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all outline-none"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary dark:text-gray-400">
                ₫
              </div>
            </div>
            
            {/* Difference indicator */}
            {difference !== 0 && !isNaN(difference) && (
              <div className={`mt-3 p-3 rounded-xl flex items-center gap-2 ${
                isIncrease 
                  ? 'bg-success/10 border border-success/30' 
                  : 'bg-danger/10 border border-danger/30'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isIncrease ? 'bg-success' : 'bg-danger'
                }`}>
                  <Icon name={isIncrease ? 'arrow-up' : 'arrow-down'} className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className={`font-bold text-lg ${isIncrease ? 'text-success' : 'text-danger'}`}>
                    {isIncrease ? '+' : ''}{difference.toLocaleString('vi-VN')}₫
                  </p>
                  <p className="text-xs text-text-secondary dark:text-gray-400">
                    {isIncrease ? 'Tăng số dư' : 'Giảm số dư'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Admin Password */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-text-primary dark:text-white">
              🔐 Mật khẩu Admin
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Nhập mật khẩu admin"
                className="w-full px-4 py-3 pr-12 border-2 border-base-300 dark:border-gray-600 rounded-xl bg-base-100 dark:bg-gray-700 focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-base-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                <Icon name={showPassword ? 'close' : 'lightbulb'} className="w-5 h-5 text-text-secondary" />
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-danger/10 border border-danger/30 rounded-xl flex items-center gap-2 animate-shake">
              <div className="w-6 h-6 rounded-full bg-danger flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">!</span>
              </div>
              <p className="text-danger text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Warning */}
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-start gap-2">
            <span className="text-xl">⚠️</span>
            <p className="text-xs text-yellow-700 dark:text-yellow-400 leading-relaxed">
              <strong>Lưu ý:</strong> Điều chỉnh số dư sẽ tạo giao dịch tự động để ghi nhận thay đổi. Hãy chắc chắn trước khi thực hiện!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 px-4 border-2 border-base-300 dark:border-gray-600 rounded-xl font-semibold hover:bg-base-200 dark:hover:bg-gray-700 transition-all"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-brand to-brand-dark text-white font-bold rounded-xl hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Xác nhận
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        .animate-shake { animation: shake 0.3s ease-out; }
      `}</style>
    </div>
  );
};
