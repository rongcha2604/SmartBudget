import React, { useState } from 'react';
import { Icon } from './Icon';
import { AdminConfig } from '../types';
import { verifyPassword } from '../utils/encryption';

interface ResetDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: () => void;
  adminConfig: AdminConfig | null;
}

export const ResetDataModal: React.FC<ResetDataModalProps> = ({
  isOpen,
  onClose,
  onConfirmReset,
  adminConfig,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handlePasswordVerify = () => {
    if (!adminConfig) {
      setError('⚠️ Chưa thiết lập mật khẩu Admin! Vui lòng thiết lập trước.');
      return;
    }

    if (!password) {
      setError('Vui lòng nhập mật khẩu!');
      return;
    }

    if (!verifyPassword(password, adminConfig.passwordHash)) {
      setError('❌ Mật khẩu không đúng!');
      return;
    }

    setError('');
    setStep(2);
  };

  const handleFinalConfirm = () => {
    onConfirmReset();
    onClose();
    setStep(1);
    setPassword('');
  };

  const handleClose = () => {
    onClose();
    setStep(1);
    setPassword('');
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[999] p-4">
      <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-danger">
            {step === 1 ? '⚠️ Xóa tất cả dữ liệu' : '🚨 XÁC NHẬN LẦN CUỐI'}
          </h2>
          <button onClick={handleClose} className="p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        {step === 1 ? (
          <>
            <div className="mb-6 p-4 bg-danger/10 border border-danger/30 rounded-lg">
              <p className="text-sm text-danger font-medium mb-2">
                ⚠️ CẢNH BÁO: Hành động này không thể hoàn tác!
              </p>
              <p className="text-sm text-text-secondary dark:text-gray-400">
                Tất cả dữ liệu sẽ bị xóa:
              </p>
              <ul className="text-sm text-text-secondary dark:text-gray-400 list-disc list-inside mt-2 space-y-1">
                <li>Tất cả giao dịch</li>
                <li>Tất cả ngân sách</li>
                <li>Tất cả mục tiêu tiết kiệm</li>
                <li>Tất cả tài khoản</li>
                <li>Tất cả thông báo</li>
              </ul>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nhập mật khẩu Admin để tiếp tục *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Mật khẩu admin"
                    className="w-full px-3 py-2 pr-10 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-base-200 dark:hover:bg-gray-600 rounded"
                  >
                    <Icon name={showPassword ? 'close' : 'lightbulb'} className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-danger/10 border border-danger/30 rounded-lg">
                  <p className="text-danger text-sm">{error}</p>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={handleClose}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handlePasswordVerify}
                className="flex-1 py-2 bg-danger text-white rounded-lg hover:bg-danger/80 transition-colors"
              >
                Tiếp tục
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-6 text-center">
              <div className="text-6xl mb-4">🚨</div>
              <p className="text-lg font-bold text-danger mb-2">
                BẠN CÓ HOÀN TOÀN CHẮC CHẮN?
              </p>
              <p className="text-sm text-text-secondary dark:text-gray-400">
                Đây là bước cuối cùng. Sau khi nhấn "XÓA TẤT CẢ", mọi dữ liệu sẽ biến mất vĩnh viễn.
              </p>
            </div>

            <div className="p-4 bg-success/10 border border-success/30 rounded-lg mb-6">
              <p className="text-sm text-success dark:text-green-400">
                💡 <strong>Gợi ý:</strong> Nếu chưa chắc, hãy sao lưu dữ liệu trước ở phần Cài đặt → Sao lưu toàn bộ (JSON)
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Quay lại
              </button>
              <button
                onClick={handleFinalConfirm}
                className="flex-1 py-2 bg-danger text-white font-bold rounded-lg hover:bg-danger/80 transition-colors"
              >
                XÓA TẤT CẢ
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

