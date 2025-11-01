import React, { useState } from 'react';
import { Icon } from './Icon';
import { SECURITY_QUESTIONS } from '../types';

interface AdminSetupProps {
  onComplete: (password: string, securityQuestion: string, securityAnswer: string) => void;
  onCancel: () => void;
}

export const AdminSetup: React.FC<AdminSetupProps> = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleStep1Continue = () => {
    if (password.length < 4) {
      setError('Mật khẩu phải có ít nhất 4 ký tự!');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp!');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleComplete = () => {
    if (!securityAnswer.trim()) {
      setError('Vui lòng trả lời câu hỏi bảo mật!');
      return;
    }
    onComplete(password, securityQuestion, securityAnswer.trim().toLowerCase());
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4">
      <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">
            {step === 1 ? '🔐 Tạo mật khẩu Admin' : '🛡️ Câu hỏi bảo mật'}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        {step === 1 ? (
          <>
            <p className="text-sm text-text-secondary dark:text-gray-400 mb-6">
              Mật khẩu admin dùng để điều chỉnh số dư tài khoản và các tính năng nhạy cảm khác.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mật khẩu *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Nhập mật khẩu (tối thiểu 4 ký tự)"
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
                onClick={onCancel}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleStep1Continue}
                className="flex-1 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors"
              >
                Tiếp tục
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-text-secondary dark:text-gray-400 mb-6">
              Câu hỏi này sẽ giúp bạn khôi phục mật khẩu nếu quên.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Chọn câu hỏi *</label>
                <select
                  value={securityQuestion}
                  onChange={(e) => setSecurityQuestion(e.target.value)}
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                >
                  {SECURITY_QUESTIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Câu trả lời *</label>
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={(e) => {
                    setSecurityAnswer(e.target.value);
                    setError('');
                  }}
                  placeholder="Nhập câu trả lời"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                />
                <p className="text-xs text-text-secondary dark:text-gray-500 mt-1">
                  Lưu ý: Câu trả lời không phân biệt chữ hoa/thường
                </p>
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
                onClick={handleComplete}
                className="flex-1 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors"
              >
                Hoàn thành
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

