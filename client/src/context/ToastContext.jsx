import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const confirmAction = useCallback(
    ({ title = 'Confirm Action', message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = true }) => {
      return new Promise((resolve) => {
        setConfirmState({
          title,
          message,
          confirmLabel,
          cancelLabel,
          danger,
          resolve,
        });
      });
    },
    []
  );

  const handleConfirmClose = (result) => {
    if (confirmState?.resolve) {
      confirmState.resolve(result);
    }
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      {/* Toast Stack */}
      <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const styles =
            toast.type === 'error'
              ? 'bg-error-container/95 border-error/40 text-on-error-container'
              : toast.type === 'info'
                ? 'bg-primary-fixed/95 border-primary/30 text-on-primary-fixed'
                : 'bg-surface-container-lowest/95 border-secondary/40 text-secondary';
          const icon =
            toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto backdrop-blur-xl border rounded-xl px-4 py-3 shadow-xl flex items-center gap-3 font-body-sm text-body-sm ${styles}`}
              role="alert"
            >
              <span className="material-symbols-outlined text-[20px] shrink-0">{icon}</span>
              <span className="flex-1 font-medium">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-on-surface/35 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-surface-container-lowest/95 backdrop-blur-xl border border-outline-variant/60 shadow-2xl p-space-lg flex flex-col gap-space-md">
            <div className="flex items-start gap-space-sm">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  confirmState.danger
                    ? 'bg-error-container/70 text-error'
                    : 'bg-primary-fixed/70 text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">
                  {confirmState.danger ? 'warning' : 'help'}
                </span>
              </div>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {confirmState.title}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {confirmState.message}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-space-sm pt-space-sm border-t border-outline-variant/30">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="px-space-md py-2 rounded-lg bg-surface-container-low border border-outline-variant/60 text-on-surface font-label-lg text-label-lg hover:bg-surface-container-high transition-colors"
              >
                {confirmState.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className={`px-space-md py-2 rounded-lg font-label-lg text-label-lg transition-all active:scale-95 ${
                  confirmState.danger
                    ? 'bg-error text-on-error hover:opacity-90'
                    : 'bg-gradient-to-r from-primary-container to-secondary text-on-primary'
                }`}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
