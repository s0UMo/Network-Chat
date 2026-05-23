import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const typeStyles = {
    success: 'bg-cyber-tertiary text-cyber-on-tertiary border-cyber-tertiary/20 shadow-[0_0_8px_rgba(78,222,163,0.3)]',
    error: 'bg-cyber-error text-cyber-on-error border-cyber-error/20 shadow-[0_0_8px_rgba(255,180,171,0.3)]',
    warning: 'bg-cyber-primary-container text-cyber-on-primary-container border-cyber-primary-container/20 shadow-[0_0_8px_rgba(160,120,255,0.3)]',
  };

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
  };

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded border backdrop-blur-md animate-slide-in-right ${typeStyles[type]}`}>
      <span className="font-semibold text-sm font-mono">{icons[type]}</span>
      <span className="text-xs font-semibold font-sans">{message}</span>
    </div>
  );
};

export default Toast;
