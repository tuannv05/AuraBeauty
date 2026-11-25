import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, ShieldAlert, ShieldCheck, Activity, Server, AlertTriangle,
  Lock, Unlock, RefreshCw, CheckCircle2, Eye, Network, Sliders
} from 'lucide-react';
import { AdminGraphifyExplorer } from '../graphify';
import { APM_MICROSERVICES } from './adminMockData';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminSecuritySystemViews({ subTab = 'antifraud', onAddToast }) {
  const [activeSubTab, setActiveSubTab] = useState(subTab); // 'antifraud' | 'graphify' | 'apm'
  
  const [fraudAlerts, setFraudAlerts] = useState([
    {
      id: 'SEC-2026-001',
      severity: 'HIGH',
      type: 'SYBIL_RING_DETECTED',
      title: 'Phát hiện vòng lặp tài khoản ảo (Sybil Ring)',
      detail: 'IP 118.69.182.44 tạo đồng thời 18 tài khoản Buyer trong 10 phút để gom voucher giảm giá 50%.',
      timestamp: '2026-11-22 14:12:00',
      status: 'UNRESOLVED'
    },
    {
      id: 'SEC-2026-002',
      severity: 'MEDIUM',
      type: 'CLICK_FARMING_SUSPICION',
      title: 'Nghi vấn cày đánh giá ảo gian hàng',
      detail: 'Shop "Mỹ Phẩm Trắng Da Cấp Tốc Kem Trộn X" nhận 45 đánh giá 5 sao từ dải IP trùng khớp.',
      timestamp: '2026-11-22 12:45:10',
      status: 'RESOLVED'
    }
  ]);

  const [apmData, setApmData] = useState(APM_MICROSERVICES);
  const [isRefreshingApm, setIsRefreshingApm] = useState(false);

  const handleBlockIp = (alertId) => {
    setFraudAlerts(prev => prev.map(a => {
      if (a.id === alertId) {
        if (onAddToast) {
          onAddToast({
            type: 'success',
            title: 'Đã phong tỏa dải IP gian lận',
            message: `Hệ thống Firewall WAF đã chặn đứng truy cập từ cảnh báo ${alertId}.`
          });
        }
        return { ...a, status: 'RESOLVED' };
      }
      return a;
    }));
  };

  const handleRefreshApm = () => {
    setIsRefreshingApm(true);
    setTimeout(() => {
      setIsRefreshingApm(false);
      if (onAddToast) {
        onAddToast({
          type: 'info',
          title: 'Đã kiểm tra kết nối 7 Microservices',
          message: 'Tất cả các dịch vụ Quarkus Mutiny và Vert.x phản hồi với độ trễ < 50ms.'
        });
      }
    }, 400);
  };

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ An Ninh & APM">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        
        {/* Navigation Sub-Tabs */}
        <div
          className="aura-glass-panel"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 18px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.88)',
            border: '1px solid #F6D8DF'
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setActiveSubTab('antifraud')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'antifraud' ? 800 : 600,
                border: activeSubTab === 'antifraud' ? '1px solid #DC2626' : '1px solid #E2E8F0',
                background: activeSubTab === 'antifraud' ? '#FEF2F2' : '#fff',
                color: activeSubTab === 'antifraud' ? '#DC2626' : '#475569',
                cursor: 'pointer'
              }}
            >
              <ShieldAlert size={15} />
              <span>Chống Gian Lận & Sybil Attack</span>
              {fraudAlerts.filter(a => a.status === 'UNRESOLVED').length > 0 && (
                <span style={{ fontSize: '11px', background: '#DC2626', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                  {fraudAlerts.filter(a => a.status === 'UNRESOLVED').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveSubTab('graphify')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'graphify' ? 800 : 600,
                border: activeSubTab === 'graphify' ? '1px solid #8B5CF6' : '1px solid #E2E8F0',
                background: activeSubTab === 'graphify' ? '#F5F3FF' : '#fff',
                color: activeSubTab === 'graphify' ? '#7C3AED' : '#475569',
                cursor: 'pointer'
              }}
            >
              <Network size={15} />
              <span>Đồ Thị Liên Kết Graphify Explorer</span>
            </button>

            <button
              onClick={() => setActiveSubTab('apm')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'apm' ? 800 : 600,
                border: activeSubTab === 'apm' ? '1px solid #059669' : '1px solid #E2E8F0',
                background: activeSubTab === 'apm' ? '#ECFDF5' : '#fff',
                color: activeSubTab === 'apm' ? '#047857' : '#475569',
                cursor: 'pointer'
              }}
            >
              <Server size={15} />
              <span>Giám Sát APM 7 Microservices</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11.5px', background: '#ECFDF5', color: '#047857', padding: '4px 10px', borderRadius: '9999px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={13} /> WAF FIREWALL ACTIVE
            </span>
          </div>
        </div>

        {/* ===================================================================
            VIEW 1: ANTI-FRAUD MONITORING
        =================================================================== */}
        {activeSubTab === 'antifraud' && (
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.04)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldAlert size={16} style={{ color: '#DC2626' }} />
                  Cảnh Báo Gian Lận & Tấn Công Sybil Attack Thời Gian Thực
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Thuật toán phát hiện bất thường: Gom voucher, tạo tài khoản ảo, gian lận đánh giá
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {fraudAlerts.map((alert) => {
                const isHigh = alert.severity === 'HIGH';
                const isUnresolved = alert.status === 'UNRESOLVED';
                return (
                  <div
                    key={alert.id}
                    style={{
                      padding: '16px',
                      borderRadius: '14px',
                      background: isUnresolved ? '#FEF2F2' : '#F8FAFC',
                      border: isUnresolved ? '1px solid #FECACA' : '1px solid #E2E8F0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: '#1C1815' }}>{alert.id}</span>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: '4px',
                            background: isHigh ? '#DC2626' : '#D97706',
                            color: '#fff'
                          }}
                        >
                          {alert.severity}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 750, color: isUnresolved ? '#991B1B' : '#1C1815' }}>
                          {alert.title}
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>{alert.timestamp}</span>
                    </div>

                    <div style={{ fontSize: '12px', color: '#475569', background: '#fff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                      {alert.detail}
                    </div>

                    {isUnresolved && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                        <button
                          onClick={() => handleBlockIp(alert.id)}
                          className="btn-pill-primary"
                          style={{ fontSize: '11.5px', padding: '6px 16px', background: '#DC2626' }}
                        >
                          ✕ Khóa Dải IP & Hủy Tài Khoản
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================================================================
            VIEW 2: GRAPHIFY KNOWLEDGE GRAPH EXPLORER
        =================================================================== */}
        {activeSubTab === 'graphify' && (
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.04)'
            }}
          >
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Network size={16} style={{ color: '#8B5CF6' }} />
                Đồ Thị Tri Thức Sàn Mỹ Phẩm (Aura Graphify Knowledge Graph)
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                Khám phá mối quan hệ liên kết giữa Người dùng, Gian hàng, Vận đơn, Thành phần INCI và Lịch sử giao dịch
              </p>
            </div>

            <AdminGraphifyExplorer />
          </div>
        )}

        {/* ===================================================================
            VIEW 3: APM MICROSERVICES MONITOR
        =================================================================== */}
        {activeSubTab === 'apm' && (
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '18px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.04)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Server size={16} style={{ color: '#10B981' }} />
                  Bảng Điều Khiển APM 7 Microservices Mutiny Reactive
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Kiểm tra trạng thái uptime, dung lượng RAM và thông lượng xử lý non-blocking Vert.x
                </p>
              </div>

              <button
                onClick={handleRefreshApm}
                disabled={isRefreshingApm}
                className="btn-pill-soft"
                style={{ fontSize: '12px', padding: '6px 14px', background: '#fff', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <RefreshCw size={13} className={isRefreshingApm ? 'animate-spin' : ''} />
                Ping tất cả Microservices
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              {apmData.map((svc) => (
                <div
                  key={svc.id}
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: '#1E293B' }}>{svc.name}</span>
                    <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', background: '#D1FAE5', padding: '2px 8px', borderRadius: '4px' }}>
                      Port {svc.port} — UP
                    </span>
                  </div>

                  <div style={{ fontSize: '11px', color: '#64748B', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', background: '#fff', padding: '8px', borderRadius: '6px', border: '1px solid #F1F5F9' }}>
                    <div>Latency: <strong style={{ color: '#059669' }}>{svc.latency}</strong></div>
                    <div>Throughput: <strong>{svc.throughput}</strong></div>
                    <div>Uptime: <strong>{svc.uptime}</strong></div>
                    <div>RAM: <strong>{svc.memory}</strong></div>
                  </div>

                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontStyle: 'italic' }}>
                    Kiến trúc: {svc.type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </WidgetErrorBoundary>
  );
}
