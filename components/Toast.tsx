import React, { useEffect } from 'react';
import { Toast as ToastType } from '../types';
import { Icon } from './Icon';

interface ToastProps {
  toast: ToastType;
  onDismiss: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const typeStyles = {
    success: 'bg-success text-white',
    warning: 'bg-yellow-500 text-white',
    danger: 'bg-danger text-white',
    info: 'bg-primary text-white',
  };

  const icons = {
    success: 'check' as const,
    warning: 'warning' as const,
    danger: 'warning' as const,
    info: 'lightbulb' as const,
  };

  return (
    <div className={`${typeStyles[toast.type]} px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px] max-w-md animate-fade-in-up`}>
      <Icon name={icons[toast.type]} className="w-5 h-5 flex-shrink-0" />
      <p className="flex-grow font-medium text-sm">{toast.message}</p>
      <button onClick={() => onDismiss(toast.id)} className="flex-shrink-0 hover:opacity-70">
        <Icon name="close" className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastType[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

export default Toast;

