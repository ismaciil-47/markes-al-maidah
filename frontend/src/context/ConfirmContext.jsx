import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolveRef = useRef(null);

  const close = useCallback((result) => {
    setState(null);
    resolveRef.current?.(result);
    resolveRef.current = null;
  }, []);

  const confirm = useCallback((message, options = {}) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({
        type: "confirm",
        message,
        title: options.title ?? "Confirm",
        confirmLabel: options.confirmLabel ?? "OK",
        cancelLabel: options.cancelLabel ?? "Cancel",
        variant: options.variant ?? "danger",
      });
    });
  }, []);

  const alert = useCallback((message, options = {}) => {
    return new Promise((resolve) => {
      resolveRef.current = () => resolve();
      setState({
        type: "alert",
        message,
        title: options.title ?? "Notice",
        confirmLabel: options.confirmLabel ?? "OK",
        variant: options.variant ?? "default",
      });
    });
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm, alert }}>
      {children}
      {state && (
        <div
          className="confirm-overlay"
          onClick={(e) =>
            e.target === e.currentTarget &&
            close(state.type === "confirm" ? false : undefined)
          }
        >
          <div
            className={`confirm-dialog confirm-dialog--${state.variant}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <div className="confirm-dialog__icon" aria-hidden>
              {state.variant === "danger" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 9v4M12 17h.01" strokeLinecap="round" />
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeLinejoin="round" />
                </svg>
              )}
              {state.variant === "warning" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
                </svg>
              )}
              {state.variant === "default" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
                </svg>
              )}
            </div>
            <h2 id="confirm-dialog-title" className="confirm-dialog__title">
              {state.title}
            </h2>
            <p className="confirm-dialog__message">{state.message}</p>
            <div className="confirm-dialog__actions">
              {state.type === "confirm" && (
                <button
                  type="button"
                  className="btn btn-secondary confirm-dialog__btn"
                  onClick={() => close(false)}
                >
                  {state.cancelLabel}
                </button>
              )}
              <button
                type="button"
                className={`btn confirm-dialog__btn confirm-dialog__btn--primary ${
                  state.variant === "danger" ? "btn-danger" : "btn-primary"
                }`}
                onClick={() => close(state.type === "confirm" ? true : undefined)}
                autoFocus
              >
                {state.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within ConfirmProvider");
  return ctx.confirm;
}

export function useAlert() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useAlert must be used within ConfirmProvider");
  return ctx.alert;
}
