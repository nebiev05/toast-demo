import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// ---------- Types ----------
type ToastData = {
  id: string;
  title: string;
  expiresAt: number; // время истечения (в миллисекундах)
};

// Ключ в localStorage для сохранения тоста
const LS_KEY = "app_active_toast_v1";

// ---------- Контекст (Toast Provider) ----------
type ToastContextType = {
  showToast: (title: string, durationSec?: number) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast должен использоваться внутри ToastProvider");
  return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastData | null>(null);
  const timeoutRef = useRef<number | null>(null);

  // Восстанавливаем тост из localStorage при монтировании
  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ToastData;
      if (parsed.expiresAt > Date.now()) {
        setToast(parsed);
      } else {
        localStorage.removeItem(LS_KEY);
      }
    }
  }, []);

  // Управляем таймером исчезновения
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!toast) return;

    const remaining = toast.expiresAt - Date.now();
    if (remaining <= 0) {
      setToast(null);
      localStorage.removeItem(LS_KEY);
      return;
    }

    timeoutRef.current = window.setTimeout(() => {
      setToast(null);
      localStorage.removeItem(LS_KEY);
    }, remaining);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [toast]);

  const showToast = (title: string, durationSec = 7) => {
    const id = Math.random().toString(36).slice(2, 9);
    const expiresAt = Date.now() + durationSec * 1000;
    const t: ToastData = { id, title, expiresAt };
    setToast(t);
    localStorage.setItem(LS_KEY, JSON.stringify(t));
  };

  const hideToast = () => {
    setToast(null);
    localStorage.removeItem(LS_KEY);
  };

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      {toast && <Toast title={toast.title} />}
    </ToastContext.Provider>
  );
};

// ---------- Компонент Toast ----------
const Toast: React.FC<{ title: string }> = ({ title }) => {
    const [visible, setVisible] = React.useState(false);

    React.useEffect(()=>{
        requestAnimationFrame(() => setVisible(true));
        return () => setVisible(false)
    }, [])
  const node = (
    <div
      style={{
        position: "fixed",
        top: visible ? 0: -100,
        left: 0,
        width: "100%",
        height: 80,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111827",
        color: "#faeedd",
        fontSize: 18,
        fontWeight: 600,
        zIndex: 9999,
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        transition: "top 0.4s ease-in-out",
      }}
    >
      {title}
    </div>
  );

  return createPortal(node, document.body);
};