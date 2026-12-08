import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, RotateCcw, Store, ShieldAlert, DollarSign,
  Users, Tag, ShieldCheck, TrendingUp, Home, RefreshCw, AlertTriangle,
  Presentation, Megaphone, X
} from 'lucide-react';
import {
  AdminDashboardView,
  AdminBiAnalyticsView,
  AdminRbacUsersView,
  AdminCampaignsView,
  AdminOrderDisputeViews,
  AdminSellerLedgerViews,
  AdminCatalogModerationViews,
  AdminSecuritySystemViews
} from '../features/admin';
import { crossZoneSync } from '../lib/crossZoneSync';
import { useManagementQuery } from '../features/catalog/managementApi';
import { ORDER_CHANGE_EVENT } from '../features/orders/operationsApi';
import { buildLocalAdminBiAnalytics } from '../lib/analyticsService';
import { AuraBrandLogo2D } from './ui';
import DashboardPresentationModal from './ui/DashboardPresentationModal';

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

  // Presentation Mode & Platform Broadcast Modal state
  const [presentationContext, setPresentationContext] = useState(null);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    severity: 'INFO'
  });

  const handlePublishBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastForm.title.trim() || !broadcastForm.message.trim()) {
      onAddToast?.({ type: 'error', message: 'Vui lòng nhập tiêu đề và nội dung thông báo.' });
      return;
    }
    crossZoneSync.publishBroadcast({
      title: broadcastForm.title.trim(),
      message: broadcastForm.message.trim(),
      severity: broadcastForm.severity,
      targetRole: 'SELLER',
      sender: 'Tổng Quản Trị Sàn Aura'
    });
    onAddToast?.({
      type: 'success',
      title: 'Đã phát thông báo toàn sàn',
      message: 'Thông báo đã đồng bộ tức thì đến tất cả gian hàng trong Seller Center.'
    });
    setBroadcastForm({ title: '', message: '', severity: 'INFO' });
    setShowBroadcastModal(false);
  };

  const navigationItems = [
    { id: 'overview', label: '0. Bàn Điều Hành (Overview)', icon: LayoutDashboard },
    { id: 'orders', label: '1. Vận Đơn Toàn Sàn', icon: Package },
    { id: 'disputes', label: '2. Xử Lý Tranh Chấp', icon: RotateCcw, badge: pendingDisputes },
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
              <span style={{ fontSize: '11px', background: '#FCE8EC', color: '#E56B85', padding: '2px 8px', borderRadius: '9999px', fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}>
                ADMIN COMMAND CENTER
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
              Trung tâm điều hành đa người bán — Quản trị đối tác &amp; đối soát tài chính minh bạch
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#1C1815' }}>Tổng Quản Trị Viên (Admin)</div>
            <div style={{ fontSize: '11px', color: '#059669', fontWeight: 650 }}>● Hệ thống đang hoạt động ổn định</div>
          </div>
          <button
            onClick={() =>
              setPresentationContext({
                period: '30d',
                analytics: buildLocalAdminBiAnalytics('30d')
              })
            }
            style={{
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'linear-gradient(135deg, #1C1815 0%, #334155 100%)',
              color: '#fff',
              borderRadius: '9999px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <Presentation size={14} /> Trình Chiếu Sàn
          </button>
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="btn-pill-soft"
            style={{ padding: '8px 14px', fontSize: '12px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '6px', background: '#FCE8EC', color: '#E56B85', border: '1px solid #F6D8DF' }}
          >
            <Megaphone size={14} /> Phát Thông Báo
          </button>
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
        <section style={{ minWidth: 0 }}>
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
                <AdminDashboardView
                  onNavigateTab={setActiveTab}
                  onOpenPresentation={(ctx) => setPresentationContext(ctx)}
                  onOpenBroadcast={() => setShowBroadcastModal(true)}
                  onAddToast={onAddToast}
                />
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
                <AdminRbacUsersView onAddToast={onAddToast} />
              )}

              {/* TAB 7: CAMPAIGNS */}
              {activeTab === 'campaigns' && (
                <AdminCampaignsView onAddToast={onAddToast} />
              )}

              {/* TAB 8: SECURITY & APM */}
              {activeTab === 'security' && (
                <AdminSecuritySystemViews subTab="antifraud" onAddToast={onAddToast} />
              )}

              {/* TAB 9: ANALYTICS & BI */}
              {activeTab === 'analytics' && (
                <AdminBiAnalyticsView
                  onOpenPresentation={(ctx) => setPresentationContext(ctx)}
                  onAddToast={onAddToast}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      {/* PLATFORM BROADCAST ANNOUNCEMENT MODAL */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form
            onSubmit={handlePublishBroadcast}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#F6D8DF] space-y-4 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Megaphone size={16} className="text-[#E56B85]" />
                Phát Thông Báo Điều Hành Toàn Sàn (Broadcast)
              </h3>
              <button type="button" onClick={() => setShowBroadcastModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tiêu đề thông báo</label>
                <input
                  type="text"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  placeholder="VD: Mở cổng đăng ký Flash Sale 12.12 — Kiểm tra tồn kho CAS"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nội dung chỉ đạo vận hành</label>
                <textarea
                  rows={3}
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  placeholder="Nhập hướng dẫn SLA, thời hạn duyệt sản phẩm hoặc thông báo bảo trì..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mức độ ưu tiên</label>
                <select
                  value={broadcastForm.severity}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, severity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none"
                >
                  <option value="INFO">Thông tin chiến dịch (INFO)</option>
                  <option value="WARNING">Cảnh báo SLA / Kiểm duyệt (WARNING)</option>
                  <option value="URGENT">Khẩn cấp toàn sàn (URGENT)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBroadcastModal(false)}
                className="px-4 py-2 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl font-extrabold text-white bg-[#E56B85] hover:bg-rose-600"
              >
                Phát tới toàn bộ Seller ngay
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BOARDROOM PRESENTATION MODE (ADMIN DECK) */}
      <DashboardPresentationModal
        isOpen={Boolean(presentationContext)}
        role="ADMIN"
        initialPeriod={presentationContext?.period || '30d'}
        onClose={() => setPresentationContext(null)}
        onAddToast={onAddToast}
      />

    </div>
  );
}
