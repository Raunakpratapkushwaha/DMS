import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = 'info', title = '', message = '', duration = 4500 }) => {
      const id = `notif-${Date.now()}-${Math.random()}`;
      const newNotif = { id, type, title, message };
      setNotifications((prev) => [...prev, newNotif]);

      if (duration > 0) {
        setTimeout(() => {
          removeNotification(id);
        }, duration);
      }
      return id;
    },
    [removeNotification]
  );

  const success = useCallback((title, message) => notify({ type: 'success', title, message }), [notify]);
  const error = useCallback((title, message) => notify({ type: 'error', title, message, duration: 6000 }), [notify]);
  const warning = useCallback((title, message) => notify({ type: 'warning', title, message, duration: 5000 }), [notify]);
  const info = useCallback((title, message) => notify({ type: 'info', title, message }), [notify]);

  return (
    <NotificationContext.Provider value={{ notify, success, error, warning, info, removeNotification }}>
      {children}
      <div className="gov-toast-container" aria-live="polite">
        {notifications.map((n) => {
          let icon = <Info size={18} className="gov-toast-icon info" />;
          if (n.type === 'success') icon = <CheckCircle2 size={18} className="gov-toast-icon success" />;
          if (n.type === 'error') icon = <AlertCircle size={18} className="gov-toast-icon error" />;
          if (n.type === 'warning') icon = <AlertTriangle size={18} className="gov-toast-icon warning" />;

          return (
            <div key={n.id} className={`gov-toast gov-toast-${n.type}`} role="status">
              <div className="gov-toast-header">
                {icon}
                <div className="gov-toast-body">
                  {n.title && <div className="gov-toast-title">{n.title}</div>}
                  {n.message && <div className="gov-toast-message">{n.message}</div>}
                </div>
                <button
                  type="button"
                  className="gov-toast-close"
                  onClick={() => removeNotification(n.id)}
                  aria-label="Close notification"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
}
