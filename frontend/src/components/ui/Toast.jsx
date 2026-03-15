import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback(({ title, description, variant = 'default' }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const variantStyles = {
    default: 'bg-[#1e1e2e] border-[#6366f1]',
    success: 'bg-[#1e1e2e] border-[#22c55e]',
    error: 'bg-[#1e1e2e] border-[#ef4444]',
    warning: 'bg-[#1e1e2e] border-[#f59e0b]',
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`${variantStyles[toast.variant] || variantStyles.default} 
              border-l-4 rounded-lg p-4 shadow-xl animate-slide-in cursor-pointer
              transition-all duration-300 hover:translate-x-[-4px]`}
            onClick={() => dismissToast(toast.id)}
          >
            {toast.title && (
              <p className="font-semibold text-white text-sm">{toast.title}</p>
            )}
            {toast.description && (
              <p className="text-gray-400 text-sm mt-1">{toast.description}</p>
            )}
          </div>
        ))}
      </div>
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </ToastContext.Provider>
  );
};
