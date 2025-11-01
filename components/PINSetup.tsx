import React, { useState } from 'react';
import { Icon } from './Icon';

interface PINSetupProps {
  onSetPIN: (pin: string) => void;
  onCancel: () => void;
}

export const PINSetup: React.FC<PINSetupProps> = ({ onSetPIN, onCancel }) => {
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const currentPin = step === 'create' ? pin : confirmPin;
  const setCurrentPin = step === 'create' ? setPin : setConfirmPin;

  const handleNumberClick = (num: number) => {
    if (currentPin.length < 4) {
      const newPin = currentPin + num;
      setCurrentPin(newPin);
      setError('');

      if (newPin.length === 4) {
        if (step === 'create') {
          setTimeout(() => {
            setStep('confirm');
          }, 300);
        } else {
          // Confirm step
          if (newPin === pin) {
            onSetPIN(pin);
          } else {
            setError('Mã PIN không khớp!');
            setTimeout(() => {
              setConfirmPin('');
              setError('');
            }, 1000);
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setCurrentPin(currentPin.slice(0, -1));
    setError('');
  };

  const handleBack = () => {
    if (step === 'confirm') {
      setStep('create');
      setConfirmPin('');
      setError('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4">
      <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {step === 'create' ? 'Tạo mã PIN' : 'Xác nhận mã PIN'}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        <p className="text-text-secondary dark:text-gray-400 mb-8 text-center">
          {step === 'create' ? 'Nhập 4 chữ số để tạo mã PIN' : 'Nhập lại mã PIN để xác nhận'}
        </p>

        {/* PIN Dots */}
        <div className="flex justify-center gap-4 mb-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all ${
                i < currentPin.length
                  ? 'bg-brand scale-110'
                  : 'bg-base-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-danger text-sm text-center mb-6 h-6">{error}</p>
        )}
        {!error && <div className="h-6 mb-6"></div>}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto mb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberClick(num)}
              className="aspect-square rounded-xl bg-base-200 dark:bg-gray-700 hover:bg-base-300 dark:hover:bg-gray-600 active:scale-95 transition-all text-2xl font-semibold"
            >
              {num}
            </button>
          ))}
          {step === 'confirm' && (
            <button
              onClick={handleBack}
              className="aspect-square rounded-xl bg-base-200 dark:bg-gray-700 hover:bg-base-300 dark:hover:bg-gray-600 active:scale-95 transition-all flex items-center justify-center"
            >
              <Icon name="close" className="w-6 h-6" />
            </button>
          )}
          {step === 'create' && <div></div>}
          <button
            onClick={() => handleNumberClick(0)}
            className="aspect-square rounded-xl bg-base-200 dark:bg-gray-700 hover:bg-base-300 dark:hover:bg-gray-600 active:scale-95 transition-all text-2xl font-semibold"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="aspect-square rounded-xl bg-base-200 dark:bg-gray-700 hover:bg-base-300 dark:hover:bg-gray-600 active:scale-95 transition-all flex items-center justify-center"
          >
            <Icon name="delete" className="w-6 h-6" />
          </button>
        </div>

        <p className="text-xs text-text-secondary dark:text-gray-500 text-center">
          Mã PIN giúp bảo vệ thông tin tài chính của bạn
        </p>
      </div>
    </div>
  );
};

