import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, RotateCcw, Search, Filter, CheckCircle2, XCircle, AlertTriangle,
  Clock, ArrowUpRight, Eye, ShieldCheck, DollarSign, Truck, FileText,
  RefreshCw, Sparkles, AlertCircle
} from 'lucide-react';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { formatCurrency } from './adminMockData';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminOrderDisputeViews({ subTab = 'orders', onAddToast }) {
  const [activeSubTab, setActiveSubTab] = useState(subTab); // 'orders' | 'disputes'
  const [orders, setOrders] = useState(() => crossZoneSync?.getOrders ? crossZoneSync.getOrders() : []);
  const [disputes, setDisputes] = useState(() => crossZoneSync?.getDisputes ? crossZoneSync.getDisputes() : []);
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [disputeStatusFilter, setDisputeStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);

  // Sync with reactive crossZoneSync
  useEffect(() => {
    const handleSync = () => {
      if (crossZoneSync?.getOrders) setOrders(crossZoneSync.getOrders());
      if (crossZoneSync?.getDisputes) setDisputes(crossZoneSync.getDisputes());
    };
    const unsubscribe = crossZoneSync?.subscribe ? crossZoneSync.subscribe(handleSync) : () => {};
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleResolveDispute = (disputeId, decision) => {
    try {
      if (crossZoneSync?.resolveDispute) {
        crossZoneSync.resolveDispute(disputeId, decision);
        setDisputes(crossZoneSync.getDisputes());
        setSelectedDispute(null);
        if (onAddToast) {
          onAddToast({
            type: 'success',
            title: 'Xử lý yêu cầu khiếu nại thành công',
            message: decision === 'REFUNDED_TO_BUYER'
              ? 'Đã duyệt hoàn tiền cho khách hàng từ quỹ tạm giữ đơn hàng.'
              : 'Đã từ chối yêu cầu hoàn và giải ngân doanh thu về ví Shop.'
          });
        }
      }
    } catch (err) {
      console.error('Error resolving dispute:', err);
      setErrorState('Không thể cập nhật kết quả xử lý yêu cầu');
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setErrorState(null);
    setTimeout(() => {
      if (crossZoneSync?.getOrders) setOrders(crossZoneSync.getOrders());
      if (crossZoneSync?.getDisputes) setDisputes(crossZoneSync.getDisputes());
      setIsLoading(false);
    }, 250);
  };

  // Filtered orders
  const filteredOrders = (orders || []).filter((o) => {
    const matchStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
    const matchSearch = !searchTerm || 
      (o.subOrderId || o.orderId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.shopName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.buyerName || o.customerName || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Filtered disputes
  const filteredDisputes = (disputes || []).filter((d) => {
    const matchStatus = disputeStatusFilter === 'ALL' || d.status === disputeStatusFilter;
    const matchSearch = !searchTerm ||
      (d.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.orderId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.shopName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.buyerName || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Đơn hàng & Khiếu nại">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        
        {/* Navigation Sub-Tabs & Actions */}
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
              onClick={() => setActiveSubTab('orders')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'orders' ? 800 : 600,
                border: activeSubTab === 'orders' ? '1px solid #E56B85' : '1px solid #E2E8F0',
                background: activeSubTab === 'orders' ? '#FCE8EC' : '#fff',
                color: activeSubTab === 'orders' ? '#E56B85' : '#475569',
                cursor: 'pointer'
              }}
            >
              <Package size={15} />
              <span>Quản Lý Vận Đơn Toàn Sàn</span>
              <span style={{ fontSize: '11px', background: '#E2E8F0', color: '#475569', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSubTab('disputes')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'disputes' ? 800 : 600,
                border: activeSubTab === 'disputes' ? '1px solid #DC2626' : '1px solid #E2E8F0',
                background: activeSubTab === 'disputes' ? '#FEF2F2' : '#fff',
                color: activeSubTab === 'disputes' ? '#DC2626' : '#475569',
                cursor: 'pointer'
              }}
            >
              <RotateCcw size={15} />
              <span>Xử Lý Khiếu Nại &amp; Hoàn Tiền</span>
              {disputes.filter(d => d.status === 'ARBITRATION_PENDING' || d.status === 'UNDER_REVIEW').length > 0 && (
                <span style={{ fontSize: '11px', background: '#DC2626', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                  {disputes.filter(d => d.status === 'ARBITRATION_PENDING' || d.status === 'UNDER_REVIEW').length}
                </span>
              )}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Tìm mã đơn, tên shop, khách hàng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '7px 12px 7px 32px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                  width: '240px',
                  background: '#fff'
                }}
              />
            </div>

            <button
              onClick={handleRefresh}
              className="btn-pill-soft"
              style={{ padding: '7px 12px', fontSize: '12px', background: '#fff', border: '1px solid #E2E8F0' }}
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* ===================================================================
            VIEW 1: CROSS-SHOP ORDERS MANAGEMENT
        =================================================================== */}
        {activeSubTab === 'orders' && (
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
            {/* Status Filter Bar */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
              {[
                { id: 'ALL', label: 'Tất cả đơn' },
                { id: 'PENDING', label: 'Chờ xác nhận' },
                { id: 'CONFIRMED', label: 'Đã xác nhận' },
                { id: 'SHIPPED', label: 'Đang giao' },
                { id: 'DELIVERED', label: 'Hoàn tất' },
                { id: 'CANCELLED', label: 'Đã hủy' }
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setOrderStatusFilter(st.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '8px',
                    fontSize: '11.5px',
                    fontWeight: orderStatusFilter === st.id ? 800 : 600,
                    border: orderStatusFilter === st.id ? '1px solid #E56B85' : '1px solid #E2E8F0',
                    background: orderStatusFilter === st.id ? '#FCE8EC' : '#fff',
                    color: orderStatusFilter === st.id ? '#E56B85' : '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Orders Table */}
            {isLoading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px' }} />
                Đang tải danh sách vận đơn...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: '#64748B' }}>
                <Package size={40} style={{ color: '#CBD5E1', margin: '0 auto 10px' }} />
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Không tìm thấy đơn hàng nào phù hợp</div>
                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
                  Hãy thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.
                </div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#64748B', fontWeight: 700 }}>
                      <th style={{ padding: '10px 8px' }}>MÃ ĐƠN HÀNG</th>
                      <th style={{ padding: '10px 10px' }}>GIAN HÀNG (SELLER)</th>
                      <th style={{ padding: '10px 10px' }}>KHÁCH HÀNG</th>
                      <th style={{ padding: '10px 8px', textAlign: 'right' }}>TỔNG TIỀN</th>
                      <th style={{ padding: '10px 8px', textAlign: 'right' }}>10% HOA HỒNG</th>
                      <th style={{ padding: '10px 8px', textAlign: 'right' }}>90% SHOP</th>
                      <th style={{ padding: '10px 10px', textAlign: 'center' }}>VẬN CHUYỂN</th>
                      <th style={{ padding: '10px 8px', textAlign: 'center' }}>TRẠNG THÁI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => {
                      const total = ord.totalAmount || 0;
                      const fee = ord.commissionAmount || Math.round(total * 0.1);
                      const sellerPayout = ord.sellerAmount || (total - fee);
                      const statusColor = 
                        ord.status === 'DELIVERED' ? '#10B981' :
                        ord.status === 'SHIPPED' || ord.status === 'SHIPPING' ? '#3B82F6' :
                        ord.status === 'PROCESSING' || ord.status === 'CONFIRMED' ? '#F59E0B' :
                        ord.status === 'CANCELLED' ? '#EF4444' : '#64748B';

                      return (
                        <tr key={ord.subOrderId || ord.orderId || Math.random()} style={{ borderBottom: '1px solid #F8FAFC' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 750, color: '#1C1815' }}>
                            {ord.subOrderId || ord.orderId || 'ORD-AURA'}
                          </td>
                          <td style={{ padding: '10px 10px', fontWeight: 650, color: '#334155' }}>
                            {ord.shopName || ord.shopId || 'Aura Mall Shop'}
                          </td>
                          <td style={{ padding: '10px 10px', color: '#475569' }}>
                            {ord.buyerName || ord.customerName || 'Khách vãng lai'}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 800, color: '#1C1815' }}>
                            {formatCurrency(total)}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#E56B85' }}>
                            {formatCurrency(fee)}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, color: '#059669' }}>
                            {formatCurrency(sellerPayout)}
                          </td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                            <span style={{ fontSize: '11px', background: '#F1F5F9', padding: '3px 8px', borderRadius: '6px', color: '#475569', fontWeight: 600 }}>
                              {ord.carrier || 'Shopee Xpress (SPX)'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 800,
                                padding: '3px 8px',
                                borderRadius: '9999px',
                                background: `${statusColor}15`,
                                color: statusColor
                              }}
                            >
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================
            VIEW 2: CLAIMS & REFUND CENTER
        =================================================================== */}
        {activeSubTab === 'disputes' && (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RotateCcw size={16} style={{ color: '#DC2626' }} />
                  Trung Tâm Xử Lý Khiếu Nại &amp; Hoàn Tiền (Claims &amp; Refund Center)
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Tiếp nhận &amp; giải quyết yêu cầu đổi trả, hoàn tiền minh bạch từ quỹ tạm giữ đơn hàng
                </p>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['ALL', 'ARBITRATION_PENDING', 'REFUNDED_TO_BUYER', 'SETTLED_TO_SELLER'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setDisputeStatusFilter(st)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: disputeStatusFilter === st ? 800 : 600,
                      border: disputeStatusFilter === st ? '1px solid #DC2626' : '1px solid #E2E8F0',
                      background: disputeStatusFilter === st ? '#FEF2F2' : '#fff',
                      color: disputeStatusFilter === st ? '#DC2626' : '#64748B',
                      cursor: 'pointer'
                    }}
                  >
                    {st === 'ALL' ? 'Tất cả' : st === 'ARBITRATION_PENDING' ? 'Chờ xử lý' : st === 'REFUNDED_TO_BUYER' ? 'Đã hoàn tiền Khách' : 'Đã giải ngân Shop'}
                  </button>
                ))}
              </div>
            </div>

            {filteredDisputes.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: '#64748B' }}>
                <CheckCircle2 size={40} style={{ color: '#10B981', margin: '0 auto 10px' }} />
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Không có yêu cầu khiếu nại hay hoàn tiền nào tồn đọng</div>
                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>
                  Tất cả yêu cầu đổi trả &amp; khiếu nại đã được xử lý hoàn tất.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filteredDisputes.map((disp) => {
                  const isPending = disp.status === 'ARBITRATION_PENDING' || disp.status === 'UNDER_REVIEW';
                  const dispKey = disp.disputeId || disp.id;
                  return (
                    <div
                      key={dispKey}
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        background: isPending ? '#FEF2F2' : '#F8FAFC',
                        border: isPending ? '1px solid #FECACA' : '1px solid #E2E8F0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 800, color: '#1C1815' }}>{dispKey}</span>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>Mã đơn: <strong>{disp.orderId || disp.subOrderId}</strong></span>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>Gian hàng: <strong>{disp.shopName || disp.sellerStore}</strong></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 850, color: '#DC2626' }}>
                            {formatCurrency(disp.amount || disp.disputeAmount)}
                          </span>
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              background: isPending ? '#DC2626' : '#10B981',
                              color: '#fff'
                            }}
                          >
                            {isPending ? 'CHỜ XỬ LÝ' : disp.status === 'REFUNDED_TO_BUYER' ? 'ĐÃ HOÀN TIỀN KHÁCH' : 'ĐÃ GIẢI NGÂN SHOP'}
                          </span>
                        </div>
                      </div>

                      <div style={{ fontSize: '12px', color: '#334155', background: '#fff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                        <div><strong>Lý do yêu cầu:</strong> {disp.reason || disp.claimReason || 'Khách báo bao bì có dấu hiệu bị cạy mở / nghi ngờ hàng giả'}</div>
                        <div style={{ marginTop: '4px', color: '#64748B' }}><strong>Người mua:</strong> {disp.buyerName || 'Nguyễn Thu Trang'} | <strong>Chứng từ:</strong> {disp.evidenceMedia || 'Ảnh chụp mã vạch & video unbox niêm phong'}</div>
                      </div>

                      {isPending && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                          <button
                            onClick={() => handleResolveDispute(dispKey, 'REFUNDED_TO_BUYER')}
                            className="btn-pill-primary"
                            style={{ fontSize: '12px', padding: '8px 18px', background: '#DC2626' }}
                          >
                            ✓ Duyệt Hoàn Tiền Cho Khách
                          </button>
                          <button
                            onClick={() => handleResolveDispute(dispKey, 'SETTLED_TO_SELLER')}
                            className="btn-pill-soft"
                            style={{ fontSize: '12px', padding: '8px 18px', background: '#fff', border: '1px solid #CBD5E1', color: '#166534', fontWeight: 750 }}
                          >
                            ✓ Từ Chối Hoàn — Giải Ngân Cho Shop
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </WidgetErrorBoundary>
  );
}
