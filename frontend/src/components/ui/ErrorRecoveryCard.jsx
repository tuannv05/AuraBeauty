import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorRecoveryCard({
  title = 'Không thể đồng bộ dữ liệu máy chủ',
  message = 'Đang hiển thị dữ liệu dự phòng. Bạn có thể bấm Thử lại để đồng bộ dữ liệu mới nhất.',
  onRetry,
  isRetrying = false,
  compact = false
}) {
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: compact ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: compact ? 'space-between' : 'center',
        gap: compact ? '14px' : '12px',
        padding: compact ? '12px 18px' : '28px 24px',
        borderRadius: 'var(--radius-md, 14px)',
        background: '#FFFBEB',
        border: '1px solid #FDE68A',
        color: '#78350F',
        textAlign: compact ? 'left' : 'center',
        flexWrap: 'wrap',
        marginBottom: '16px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: compact ? 1 : 'unset', minWidth: '220px' }}>
        <AlertTriangle size={compact ? 18 : 24} style={{ color: '#D97706', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: compact ? '13px' : '15px', fontWeight: 700, color: '#451A03' }}>{title}</div>
          <div style={{ fontSize: '12.5px', color: '#92400E', marginTop: '2px' }}>{message}</div>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 16px',
            borderRadius: '9999px',
            background: '#1C1815',
            color: '#FFFFFF',
            fontSize: '12.5px',
            fontWeight: 650,
            border: 'none',
            cursor: isRetrying ? 'not-allowed' : 'pointer',
            opacity: isRetrying ? 0.65 : 1,
            flexShrink: 0,
            whiteSpace: 'nowrap'
          }}
        >
          <RefreshCw size={13} className={isRetrying ? 'animate-spin' : ''} />
          {isRetrying ? 'Đang kết nối...' : 'Thử lại'}
        </button>
      )}
    </div>
  );
}
