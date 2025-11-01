import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';

interface LockScreenProps {
  onUnlock: () => void;
  correctPIN: string;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock, correctPIN }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === correctPIN) {
        onUnlock();
      } else {
        setError('Mã PIN không đúng!');
        setShake(true);
        setTimeout(() => {
          setPin('');
          setShake(false);
          setError('');
        }, 500);
      }
    }
  }, [pin, correctPIN, onUnlock]);

  const handleNumberClick = (num: number) => {
    if (pin.length < 4) {
      setPin(pin + num);
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-brand to-secondary flex items-center justify-center z-[999]">
      <div className="text-center text-white">
        <div className="mb-8">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-5xl">🔒</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Ví Thông Minh</h1>
          <p className="text-white/80">Nhập mã PIN để tiếp tục</p>
        </div>

        {/* PIN Dots */}
        <div className={`flex justify-center gap-4 mb-2 ${shake ? 'animate-[shake_0.3s_ease-in-out]' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all ${
                i < pin.length ? 'bg-white scale-110' : 'bg-white/30'
              }`}
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-red-200 text-sm mb-6 h-6">{error}</p>
        )}
        {!error && <div className="h-6 mb-6"></div>}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberClick(num)}
              className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 active:bg-white/40 transition-all text-2xl font-semibold flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div className="w-16 h-16"></div>
          <button
            onClick={() => handleNumberClick(0)}
            className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 active:bg-white/40 transition-all text-2xl font-semibold flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 active:bg-white/40 transition-all flex items-center justify-center"
          >
            <Icon name="delete" className="w-6 h-6" />
          </button>
        </div>

      </div>
    </div>
  );
};

