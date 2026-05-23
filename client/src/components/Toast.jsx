import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const typeStyles = {
    success: 'bg-emerald-500 text-white dark:bg-emerald-600/90 dark:border-emerald-500/20',
    error: 'bg-red-500 text-white dark:bg-red-600/90 dark:border-red-500/20',
    warning: 'bg-amber-500 text-slate-900 dark:bg-amber-600/90 dark:border-amber-500/20 dark:text-white',
  };

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
  };

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border border-transparent backdrop-blur-md animate-slide-in-right ${typeStyles[type]}`}>
      <span className="font-semibold text-sm">{icons[type]}</span>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default Toast;
