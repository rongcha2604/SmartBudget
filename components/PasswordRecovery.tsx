import React, { useState } from 'react';
import { Icon } from './Icon';
import { AdminConfig } from '../types';

interface PasswordRecoveryProps {
  adminConfig: AdminConfig;
  onResetPassword: (newPassword: string) => void;
  onCancel: () => void;
}

export const PasswordRecovery: React.FC<PasswordRecoveryProps> = ({
  adminConfig,
  onResetPassword,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [answer, setAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleVerifyAnswer = () => {
    if (answer.trim().toLowerCase() !== adminConfig.securityAnswer.toLowerCase()) {
      setError('Câu trả lời không đúng!');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleResetPassword = () => {
    if (newPassword.length < 4) {
      setError('Mật khẩu phải có ít nhất 4 ký tự!');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }
    onResetPassword(newPassword);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4">
      <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">
            {step === 1 ? '🔑 Khôi phục mật khẩu' : '🔐 Tạo mật khẩu mới'}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        {step === 1 ? (
          <>
            <p className="text-sm text-text-secondary dark:text-gray-400 mb-6">
              Trả lời câu hỏi bảo mật để khôi phục mật khẩu.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Câu hỏi bảo mật</label>
                <div className="p-3 bg-base-200 dark:bg-gray-700 rounded-lg">
                  <p className="font-medium">{adminConfig.securityQuestion}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Câu trả lời *</label>
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    setError('');
                  }}
                  placeholder="Nhập câu trả lời"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                  autoFocus
                />
              </div>

              {error && (
                <p className="text-danger text-sm">{error}</p>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={onCancel}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleVerifyAnswer}
                className="flex-1 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors"
              >
                Tiếp tục
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-success dark:text-green-400 mb-6">
              ✅ Xác thực thành công! Tạo mật khẩu mới bên dưới.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mật khẩu mới *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Nhập mật khẩu mới (tối thiểu 4 ký tự)"
                    className="w-full px-3 py-2 pr-10 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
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

              <div>
                <label className="block text-sm font-medium mb-1">Xác nhận mật khẩu *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                />
              </div>

              {error && (
                <p className="text-danger text-sm">{error}</p>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Quay lại
              </button>
              <button
                onClick={handleResetPassword}
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-success/80 transition-colors"
              >
                Đặt lại mật khẩu
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

