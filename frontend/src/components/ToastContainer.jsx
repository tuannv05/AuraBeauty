import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Thông báo hệ thống">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type || 'info'}`}>
          {toast.type === 'success' && (
            <CheckCircle2 size={22} style={{ color: '#34d399', flexShrink: 0 }} />
          )}
          {toast.type === 'warning' && (
            <AlertTriangle size={22} style={{ color: '#fbbf24', flexShrink: 0 }} />
          )}
          {toast.type === 'error' && (
            <AlertCircle size={22} style={{ color: '#f87171', flexShrink: 0 }} />
          )}
          {(!toast.type || toast.type === 'info') && (
            <Info size={22} style={{ color: '#38bdf8', flexShrink: 0 }} />
          )}
          <div style={{ flex: 1, fontSize: '15px', fontWeight: 600, lineHeight: 1.5 }}>
            {toast.message}
            {toast.action && (
              <button
                onClick={toast.action.onClick}
                style={{
                  marginLeft: '12px',
                  color: '#93c5fd',
                  textDecoration: 'underline',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer'
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            style={{
              color: 'rgba(255, 255, 255, 0.7)',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              cursor: 'pointer',
              background: 'transparent',
              border: 'none',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
              e.currentTarget.style.background = 'transparent';
            }}
            title="Đóng thông báo"
          >
            <X size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}
