import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, Scale, Store, ShieldAlert, DollarSign,
  Users, Tag, ShieldCheck, TrendingUp, Home, RefreshCw, AlertTriangle
} from 'lucide-react';
import {
  AdminDashboardView,
  AdminOrderDisputeViews,
  AdminSellerLedgerViews,
  AdminCatalogModerationViews,
  AdminSecuritySystemViews
} from '../features/admin';
import { crossZoneSync } from '../lib/crossZoneSync';
import { useManagementQuery } from '../features/catalog/managementApi';
import { ORDER_CHANGE_EVENT } from '../features/orders/operationsApi';
import { AuraBrandLogo2D } from './ui';

export default function AdminZone({ user, onNavigateHome, activeTab: propTab, onTabChange, onAddToast }) {
  const [internalTab, setInternalTab] = useState('overview');
  const activeTab = propTab !== undefined ? propTab : internalTab;

  const setActiveTab = (tab) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalTab(tab);
    }
  };

  const disputeQuery = useManagementQuery(user, '/orders/disputes');
  useEffect(() => { disputeQuery.reload(); }, [activeTab]);
  useEffect(() => {
    const refresh = () => disputeQuery.reload();
    window.addEventListener(ORDER_CHANGE_EVENT, refresh);
    return () => window.removeEventListener(ORDER_CHANGE_EVENT, refresh);
  }, [user?.accessToken]);
  const pendingDisputes = (disputeQuery.data || []).filter(d => ['OPEN', 'ESCALATED', 'REFUND_FAILED'].includes(d.status)).length;

  // Badges state from crossZoneSync
  const [badgeCounts, setBadgeCounts] = useState({
    pendingDisputes: 0,
    pendingPayouts: 0
  });

  useEffect(() => {
    const updateBadges = () => {
      const pendingDisputes = 0;
      const fin = crossZoneSync?.getFinance ? crossZoneSync.getFinance() : null;
      const pendingPayouts = fin?.pendingWithdrawRequests?.length || 0;
      setBadgeCounts({ pendingDisputes, pendingPayouts });
    };

    updateBadges();
    const unsubscribe = crossZoneSync?.subscribe ? crossZoneSync.subscribe(updateBadges) : () => {};
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Users & Roles state
  const [usersList, setUsersList] = useState([
    { id: 'usr-1', email: 'lananh.beauty@gmail.com', name: 'Nguyễn Lan Anh', role: 'BUYER', rank: 'Hạng Kim Cương', status: 'ACTIVE', spent: '18.400.000₫' },
    { id: 'usr-2', email: 'spammer99@junk.com', name: 'Trần Văn Bom Hàng', role: 'BUYER', rank: 'Hạng Chuẩn', status: 'LOCKED', spent: '0₫' },
    { id: 'usr-3', email: 'staff.audit@cosmetics.com', name: 'Lê Thanh (Kiểm Duyệt Viên)', role: 'STAFF_AUDITOR', rank: 'Nhân viên sàn', status: 'ACTIVE', spent: 'N/A' },
    { id: 'usr-4', email: 'staff.finance@cosmetics.com', name: 'Hoàng Minh (Kế Toán Đối Soát)', role: 'STAFF_ACCOUNTANT', rank: 'Nhân viên sàn', status: 'ACTIVE', spent: 'N/A' }
  ]);

  // Campaigns state
  const [platformVouchers, setPlatformVouchers] = useState([
    { code: 'BEAUTYFEST50K', title: 'Siêu Sale Toàn Sàn Giảm 50k', minSpend: 399000, discount: 50000, type: 'PLATFORM' },
    { code: 'FREESHIPMAX', title: 'Freeship Toàn Quốc Không Giới Hạn', minSpend: 149000, discount: 30000, type: 'FREESHIP' }
  ]);

  const [flashSaleSlots, setFlashSaleSlots] = useState([
    { time: '00:00 - 02:00', title: 'Deal Nửa Đêm (Midnight Flash Sale)', itemsCount: 45, status: 'ENDED' },
    { time: '12:00 - 14:00', title: 'Khung Giờ Vàng Nghỉ Trưa', itemsCount: 88, status: 'ACTIVE' },
    { time: '20:00 - 22:00', title: 'Đêm Hội Săn Sale Mỹ Phẩm', itemsCount: 120, status: 'UPCOMING' }
  ]);

  const navigationItems = [
    { id: 'overview', label: '0. Bàn Điều Hành (Overview)', icon: LayoutDashboard },
    { id: 'orders', label: '1. Vận Đơn Toàn Sàn', icon: Package },
    { id: 'disputes', label: '2. Xử Lý Tranh Chấp', icon: Scale, badge: pendingDisputes },
    { id: 'merchants', label: '3. Thẩm Định Mall & CBMP', icon: Store, badge: 1 },
    { id: 'products', label: '4. Kiểm duyệt sản phẩm', icon: ShieldAlert },
    { id: 'finance', label: '5. Tài Chính & Quyết Toán', icon: DollarSign, badge: badgeCounts.pendingPayouts },
    { id: 'users', label: '6. Phân Quyền Nhân Sự', icon: Users },
    { id: 'campaigns', label: '7. Chiến Dịch Marketing', icon: Tag },
    { id: 'security', label: '8. An Ninh & Vận Hành', icon: ShieldCheck },
    { id: 'analytics', label: '9. Báo Cáo GMV Chi Tiết', icon: TrendingUp }
  ];

  return (
    <div style={{ padding: '0 16px 40px 16px', maxWidth: '1440px', margin: '0 auto' }}>
      
      {/* =====================================================================
          TOP HEADER
      ===================================================================== */}
      <header
        className="aura-glass-panel"
        style={{
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(16px)',
          borderRadius: '20px',
          border: '1px solid #F6D8DF',
          padding: '16px 24px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 8px 30px rgba(229,107,133,0.06)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <AuraBrandLogo2D compact={true} height={40} onClick={onNavigateHome} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '18px', fontWeight: 850, color: '#1C1815', margin: 0, letterSpacing: '-0.3px' }}>
                Aura Beauty Mall — Kênh Quản Trị Vận Hành Sàn
              </h1>
              <span style={{ fontSize: '11px', background: '#FCE8EC', color: '#E56B85', padding: '2px 8px', borderRadius: '9999px', fontWeight: 800 }}>
                ADMIN COMMAND CENTER
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
              Trung tâm điều hành đa người bán — Quản trị đối tác &amp; đối soát tài chính minh bạch
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right', display: 'none', md: { display: 'block' } }}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1C1815' }}>Tổng Quản Trị Viên (Admin)</div>
            <div style={{ fontSize: '11px', color: '#059669', fontWeight: 650 }}>● Hệ thống đang hoạt động ổn định</div>
          </div>
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="btn-pill-soft"
              style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', border: '1px solid #F6D8DF' }}
            >
              <Home size={14} /> Về Sàn Mua Sắm
            </button>
          )}
        </div>
      </header>

      {/* =====================================================================
          WORKSPACE LAYOUT: SIDEBAR + MAIN CONTENT
      ===================================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* Left Sidebar Navigation */}
        <aside
          className="aura-glass-panel"
          style={{
            background: 'rgba(255, 255, 255, 0.82)',
            backdropFilter: 'blur(16px)',
            borderRadius: '20px',
            border: '1px solid #F6D8DF',
            padding: '14px',
            boxShadow: '0 8px 24px rgba(229,107,133,0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            position: 'sticky',
            top: '20px'
          }}
        >
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  border: '1px solid transparent',
                  background: 'transparent',
                  color: isActive ? '#E56B85' : '#334155',
                  fontSize: '12px',
                  fontWeight: isActive ? 800 : 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'color 0.18s ease',
                  overflow: 'hidden'
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="admin-active-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '12px',
                      background: '#FCE8EC',
                      border: '1px solid #F6D8DF',
                      zIndex: 0
                    }}
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', position: 'relative', zIndex: 1 }}>
                  <Icon size={15} style={{ color: isActive ? '#E56B85' : '#64748B' }} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span style={{ fontSize: '10.5px', background: '#E56B85', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800, position: 'relative', zIndex: 1 }}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Admin Workspace */}
        <main style={{ minWidth: 0 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {/* TAB 0: OVERVIEW EXECUTIVE DASHBOARD */}
              {activeTab === 'overview' && (
                <AdminDashboardView onNavigateTab={setActiveTab} />
              )}

              {/* TAB 1: CROSS-SHOP ORDERS */}
              {activeTab === 'orders' && (
                <AdminOrderDisputeViews user={user} subTab="orders" onAddToast={onAddToast} />
              )}

              {/* TAB 2: DISPUTE ARBITRATION ESCROW */}
              {activeTab === 'disputes' && (
                <AdminOrderDisputeViews user={user} subTab="disputes" onAddToast={onAddToast} />
              )}

              {/* TAB 3: MERCHANTS & MALL KYC */}
              {activeTab === 'merchants' && (
                <AdminSellerLedgerViews subTab="merchants" onAddToast={onAddToast} />
              )}

              {/* TAB 4: PRODUCTS & INCI SAFETY */}
              {activeTab === 'products' && (
                <AdminCatalogModerationViews user={user} subTab="products" onAddToast={onAddToast} />
              )}

              {/* TAB 5: FINANCE & DOUBLE-ENTRY LEDGER */}
              {activeTab === 'finance' && (
                <AdminSellerLedgerViews subTab="finance" onAddToast={onAddToast} />
              )}

              {/* TAB 6: USERS & RBAC */}
              {activeTab === 'users' && (
                <div className="aura-glass-panel" style={{ padding: '24px', borderRadius: '20px', background: '#fff', border: '1px solid #F6D8DF' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1C1815', margin: '0 0 4px 0' }}>
                    Quản Lý Tài Khoản Toàn Sàn &amp; Phân Quyền Vận Hành (RBAC)
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 16px 0' }}>
                    Phân định vai trò: Tổng Quản Trị (ADMIN), Kiểm Duyệt Dược Mỹ Phẩm (STAFF_AUDITOR), Kế Toán Đối Soát (STAFF_ACCOUNTANT)
                  </p>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontWeight: 700 }}>
                          <th style={{ padding: '10px 12px' }}>Tên &amp; Email</th>
                          <th style={{ padding: '10px 12px' }}>Vai Trò (Role)</th>
                          <th style={{ padding: '10px 12px' }}>Cấp Bậc / Quyền Hạn</th>
                          <th style={{ padding: '10px 12px' }}>Chi Tiêu</th>
                          <th style={{ padding: '10px 12px' }}>Trạng Thái</th>
                          <th style={{ padding: '10px 12px', textAlign: 'center' }}>Thao Tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersList.map(u => (
                          <tr key={u.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: 700, color: '#1C1815' }}>{u.name}</div>
                              <div style={{ fontSize: '11.5px', color: '#64748B' }}>{u.email}</div>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <code style={{ fontSize: '11.5px', fontWeight: 750, background: '#F1F5F9', color: '#1E293B', padding: '3px 8px', borderRadius: '4px' }}>
                                {u.role}
                              </code>
                            </td>
                            <td style={{ padding: '12px', fontWeight: 650, color: '#334155' }}>{u.rank}</td>
                            <td style={{ padding: '12px', fontWeight: 750, color: '#E56B85' }}>{u.spent}</td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                background: u.status === 'ACTIVE' ? '#ECFDF5' : '#FEE2E2',
                                color: u.status === 'ACTIVE' ? '#059669' : '#DC2626',
                                fontSize: '11px',
                                fontWeight: 800,
                                padding: '3px 9px',
                                borderRadius: '9999px'
                              }}>
                                {u.status}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <button
                                onClick={() => {
                                  setUsersList(prev => prev.map(item => item.id === u.id ? { ...item, status: item.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' } : item));
                                }}
                                style={{
                                  background: u.status === 'ACTIVE' ? '#FEF2F2' : '#F0FDF4',
                                  border: u.status === 'ACTIVE' ? '1px solid #FECACA' : '1px solid #BBF7D0',
                                  color: u.status === 'ACTIVE' ? '#DC2626' : '#166534',
                                  padding: '5px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11.5px',
                                  fontWeight: 750,
                                  cursor: 'pointer'
                                }}
                              >
                                {u.status === 'ACTIVE' ? 'Khóa' : 'Mở'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 7: CAMPAIGNS */}
              {activeTab === 'campaigns' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div className="aura-glass-panel" style={{ padding: '24px', borderRadius: '20px', background: '#fff', border: '1px solid #F6D8DF' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1C1815', margin: 0 }}>
                          Mã Giảm Giá Toàn Sàn (Platform Vouchers) &amp; Freeship
                        </h3>
                        <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
                          Chi phí chiết khấu được hạch toán trực tiếp từ ngân sách Marketing của sàn
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const code = `SALE${Math.floor(Math.random() * 900 + 100)}K`;
                          setPlatformVouchers(prev => [...prev, { code, title: `Voucher Flash Sale ${code}`, minSpend: 299000, discount: 40000, type: 'PLATFORM' }]);
                        }}
                        className="btn-pill-primary"
                        style={{ fontSize: '12px', padding: '7px 16px' }}
                      >
                        + Tạo Voucher Mới
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                      {platformVouchers.map(v => (
                        <div key={v.code} style={{ border: '1.5px dashed #F472B6', borderRadius: '12px', padding: '16px', background: '#FDF2F8' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '12px', fontWeight: 800, color: '#BE185D' }}>{v.code}</span>
                            <span style={{ fontSize: '11px', background: '#1C1815', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>{v.type}</span>
                          </div>
                          <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#1C1815', margin: '6px 0 2px 0' }}>{v.title}</h4>
                          <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>Áp dụng chung cho tất cả các đơn từ {v.minSpend.toLocaleString('vi-VN')}₫</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="aura-glass-panel" style={{ padding: '24px', borderRadius: '20px', background: '#fff', border: '1px solid #F6D8DF' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1C1815', margin: '0 0 14px 0' }}>
                      Khung Giờ Flash Sale Toàn Sàn
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {flashSaleSlots.map(f => (
                        <div key={f.time} style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC' }}>
                          <div>
                            <strong style={{ fontSize: '13.5px', color: '#1C1815' }}>{f.time}</strong> — {f.title}
                            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                              Đã duyệt <strong>{f.itemsCount} sản phẩm</strong> từ các thương hiệu tham gia
                            </div>
                          </div>
                          <span style={{
                            background: f.status === 'ACTIVE' ? '#ECFDF5' : f.status === 'UPCOMING' ? '#EFF6FF' : '#F1F5F9',
                            color: f.status === 'ACTIVE' ? '#059669' : f.status === 'UPCOMING' ? '#1D4ED8' : '#64748B',
                            fontSize: '11.5px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '9999px'
                          }}>
                            {f.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: SECURITY & APM */}
              {activeTab === 'security' && (
                <AdminSecuritySystemViews subTab="antifraud" onAddToast={onAddToast} />
              )}

              {/* TAB 9: ANALYTICS & BI */}
              {activeTab === 'analytics' && (
                <AdminDashboardView onNavigateTab={setActiveTab} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

    </div>
  );
}
