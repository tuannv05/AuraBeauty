import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Loader2, ShieldAlert, CheckCircle2, XCircle, AlertTriangle,
  Search, Filter, Check, X, Eye, FileText, Sparkles, AlertCircle
} from 'lucide-react';
import { managementRequest, useManagementQuery } from '../catalog/managementApi';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminCatalogModerationViews({ subTab = 'products', user, onAddToast }) {
  const [activeSubTab, setActiveSubTab] = useState(subTab); // 'products' | 'inci-standards'
  const [statusFilter, setStatusFilter] = useState('SUBMITTED');
  const [pendingId, setPendingId] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState('');
  const list = useManagementQuery(user, activeSubTab === 'products' ? '/products/admin/moderation?status=' + statusFilter : null);
  const pendingProducts = list.data || [];

  const standardIngredients = [
    { name: 'BHA (Salicylic Acid)', maxSafeDose: '2.0%', function: 'Tẩy tế bào chết, làm sạch lỗ chân lông, trị mụn' },
    { name: 'Retinol', maxSafeDose: '1.0%', function: 'Chống lão hóa, tăng sinh collagen, trẻ hóa da' },
    { name: 'Niacinamide (Vitamin B3)', maxSafeDose: '10.0%', function: 'Kiềm dầu, sáng da, mờ thâm nám, phục hồi' },
    { name: 'Centella Asiatica (Rau má)', maxSafeDose: 'An toàn 100%', function: 'Làm dịu khẩn cấp, kháng viêm mụn' }
  ];

  const bannedSubstances = [
    { name: 'Corticoid (Dexamethasone/Hydrocortisone)', regulation: 'Phụ lục II ASEAN Cosmetic Directive', risk: 'Gây teo da, giãn mao mạch, nghiện phụ thuộc corticoid' },
    { name: 'Thủy ngân (Mercury & hợp chất)', regulation: 'Giới hạn tối đa < 1 ppm (vết ô nhiễm)', risk: 'Nhiễm độc thận, ức chế melanin cưỡng bức, hủy hoại hệ thần kinh' },
    { name: 'Hydroquinone (không kê đơn)', regulation: 'Nghiêm cấm trong mỹ phẩm lưu hành thông thường', risk: 'Gây bệnh Ochronosis (sạm da vĩnh viễn), mất sắc tố da đột ngột' },
    { name: 'Chì & Kim loại nặng (Lead/Arsenic)', regulation: 'Chì < 20 ppm, Arsenic < 5 ppm', risk: 'Tích tụ sinh học, nhiễm độc cơ quan nội tạng' }
  ];

  const [searchTerm, setSearchTerm] = useState('');
  async function moderate(product, action) {
    if (pendingId) return;
    setPendingId(product.id);
    setActionError('');
    try {
      let path = '/products/admin/' + encodeURIComponent(product.id) + '/' + action;
      if (action === 'reject') path += '?reason=' + encodeURIComponent(reason.trim());
      await managementRequest(user, path, { method: 'PUT' });
      setRejecting(null);
      setReason('');
      list.reload();
      onAddToast?.({ type: 'success', message: action === 'approve' ? 'Đã xuất bản sản phẩm.' : 'Đã từ chối hồ sơ sản phẩm.' });
    } catch (error) {
      setActionError(error.message);
    } finally {
      setPendingId(null);
    }
  }
  const filteredProducts = pendingProducts.filter(p => !searchTerm || [p.name, p.shopId].some(value =>
    (value || '').toLowerCase().includes(searchTerm.trim().toLowerCase())));

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Kiểm duyệt Sản phẩm & INCI">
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
              onClick={() => setActiveSubTab('products')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'products' ? 800 : 600,
                border: activeSubTab === 'products' ? '1px solid #E56B85' : '1px solid #E2E8F0',
                background: activeSubTab === 'products' ? '#FCE8EC' : '#fff',
                color: activeSubTab === 'products' ? '#E56B85' : '#475569',
                cursor: 'pointer'
              }}
            >
              <Package size={15} />
              <span>Hàng Đợi Kiểm Duyệt Sản Phẩm</span>
              {pendingProducts.filter(p => p.status === 'SUBMITTED').length > 0 && (
                <span style={{ fontSize: '11px', background: '#E56B85', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                  {pendingProducts.filter(p => p.status === 'SUBMITTED').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveSubTab('inci-standards')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'inci-standards' ? 800 : 600,
                border: activeSubTab === 'inci-standards' ? '1px solid #D97706' : '1px solid #E2E8F0',
                background: activeSubTab === 'inci-standards' ? '#FEF3C7' : '#fff',
                color: activeSubTab === 'inci-standards' ? '#92400E' : '#475569',
                cursor: 'pointer'
              }}
            >
              <ShieldAlert size={15} />
              <span>Tiêu Chuẩn Hoạt Chất INCI & Chất Cấm ASEAN</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11.5px', background: '#FEF3C7', color: '#B45309', padding: '4px 10px', borderRadius: '9999px', fontWeight: 800 }}>
              Hồ sơ sản phẩm
            </span>
          </div>
        </div>

        {/* ===================================================================
            VIEW 1: PRODUCT MODERATION QUEUE
        =================================================================== */}
        {activeSubTab === 'products' && (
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
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0 }}>
                  Kiểm duyệt hồ sơ sản phẩm
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Đối chiếu số công bố CBMP và loại bỏ các sản phẩm chứa Corticoid / Thủy ngân
                </p>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                {['SUBMITTED', 'PUBLISHED', 'REJECTED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: statusFilter === st ? 800 : 600,
                      border: statusFilter === st ? '1px solid #E56B85' : '1px solid #E2E8F0',
                      background: statusFilter === st ? '#FCE8EC' : '#fff',
                      color: statusFilter === st ? '#E56B85' : '#64748B',
                      cursor: 'pointer'
                    }}
                  >
                    {st === 'ALL' ? 'Tất cả' : st === 'SUBMITTED' ? 'Chờ duyệt' : st === 'PUBLISHED' ? 'Đã duyệt' : 'Đã từ chối'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label>Tìm hồ sơ <input type="search" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Tên sản phẩm hoặc mã gian hàng" className="border rounded p-2" /></label>
              <button type="button" className="btn-pill-soft self-start" disabled={list.loading || Boolean(pendingId)} onClick={list.reload}>Làm mới</button>
              {actionError && !rejecting && <p role="alert">{actionError}</p>}
              {list.loading && <p role="status">Đang tải hồ sơ…</p>}
              {list.error && <p role="alert">{list.error} <button onClick={list.reload}>Thử lại</button></p>}
              {!list.loading && !list.error && filteredProducts.length === 0 && <p>Chưa có sản phẩm ở trạng thái đã chọn.</p>}
              {rejecting && <div className="fixed inset-0 z-50 grid place-items-center bg-black/30" role="presentation">
                <form role="dialog" aria-modal="true" aria-labelledby="reject-product-title" className="bg-white rounded-lg p-5 space-y-3 max-w-md" onSubmit={e => { e.preventDefault(); moderate(rejecting, 'reject'); }}>
                  <h3 id="reject-product-title" className="font-bold">Từ chối hồ sơ {rejecting.name}?</h3>
                  <p>Sản phẩm sẽ ngừng chờ duyệt. Người bán sẽ thấy lý do từ chối.</p>
                  <label>Lý do từ chối <textarea autoFocus required maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="block w-full border rounded p-2" /></label>
                  {actionError && <p role="alert">{actionError}</p>}
                  <div className="flex gap-3"><button type="button" disabled={Boolean(pendingId)} onClick={() => { setRejecting(null); setActionError(''); }}>Quay lại</button>
                  <button type="submit" className="btn-pill-primary" disabled={!reason.trim() || Boolean(pendingId)}>{pendingId && <Loader2 size={14} className="inline animate-spin" />} Xác nhận từ chối</button></div>
                </form>
              </div>}
              {filteredProducts.map((prod) => {
                return (
                  <div
                    key={prod.id}
                    style={{
                      padding: '16px',
                      borderRadius: '14px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 800, color: '#1C1815' }}>{prod.name}</span>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>Shop: <strong>{prod.shopId}</strong></span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>
                          Số công bố CBMP: <strong style={{ color: prod.registrationNo === 'Không có số CBMP' ? '#DC2626' : '#1C1815' }}>{prod.registrationNo}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: '#F1F5F9',
                            color: '#475569'
                          }}
                        >
                          {prod.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: '12px', background: '#fff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                      <div style={{ fontWeight: 700, color: '#475569', marginBottom: '3px' }}>Bảng thành phần phân tích (INCI Declaration):</div>
                      <div style={{ color: '#334155', fontWeight: 400 }}>
                        {(prod.ingredients || []).map(i => i.inciName).filter(Boolean).join(', ') || 'Chưa khai báo'}
                      </div>
                    </div>

                    {prod.rejectionReason && <p>Lý do từ chối: {prod.rejectionReason}</p>}
                    {prod.status === 'SUBMITTED' && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                        <button
                          disabled={Boolean(pendingId)} onClick={() => moderate(prod, 'approve')}
                          className="btn-pill-primary"
                          style={{ fontSize: '11.5px', padding: '6px 16px', background: '#059669' }}
                        >
                          {pendingId === prod.id && <Loader2 className="inline animate-spin" size={14} />} Phê duyệt xuất bản
                        </button>
                        <button
                          disabled={Boolean(pendingId)} onClick={() => { setRejecting(prod); setReason(''); setActionError(''); }}
                          style={{
                            padding: '6px 14px',
                            borderRadius: '8px',
                            border: '1px solid #FECACA',
                            background: '#FEF2F2',
                            color: '#DC2626',
                            fontSize: '11.5px',
                            fontWeight: 750,
                            cursor: 'pointer'
                          }}
                        >
                          Từ chối hồ sơ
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
            VIEW 2: INCI STANDARDS & ASEAN BANNED SUBSTANCES
        =================================================================== */}
        {activeSubTab === 'inci-standards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Safe ingredients list */}
            <div
              className="aura-glass-panel"
              style={{
                padding: '20px',
                borderRadius: '18px',
                background: 'rgba(255, 255, 255, 0.9)',
                border: '1px solid #F6D8DF'
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: '0 0 4px 0' }}>
                Danh Mục Hoạt Chất Tiêu Chuẩn & Nồng Độ Giới Hạn An Toàn
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 14px 0' }}>
                Quy chuẩn thẩm định công thức theo Dược điển Quốc gia và Hiệp định Mỹ phẩm ASEAN
              </p>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#64748B', fontWeight: 700 }}>
                      <th style={{ padding: '8px 10px' }}>HOẠT CHẤT (INCI NAME)</th>
                      <th style={{ padding: '8px 10px' }}>NỒNG ĐỘ TỐI ĐA CHO PHÉP</th>
                      <th style={{ padding: '8px 10px' }}>CÔNG DỤNG CHÍNH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standardIngredients.map((ing) => (
                      <tr key={ing.name} style={{ borderBottom: '1px solid #F8FAFC' }}>
                        <td style={{ padding: '10px 10px', fontWeight: 750, color: '#1C1815' }}>{ing.name}</td>
                        <td style={{ padding: '10px 10px', color: '#059669', fontWeight: 700 }}>{ing.maxSafeDose}</td>
                        <td style={{ padding: '10px 10px', color: '#475569' }}>{ing.function}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Banned substances list */}
            <div
              className="aura-glass-panel"
              style={{
                padding: '20px',
                borderRadius: '18px',
                background: '#FEF2F2',
                border: '1px solid #FECACA'
              }}
            >
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#991B1B', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldAlert size={16} /> Danh Mục Chất Cấm Tuyệt Đối (ASEAN Cosmetic Directive Banned List)
              </h3>
              <p style={{ fontSize: '12px', color: '#7F1D1D', margin: '0 0 14px 0' }}>
                Sản phẩm phát hiện có chứa bất kỳ hoạt chất nào dưới đây sẽ bị hệ thống tự động khóa vĩnh viễn và gửi thông báo tới cơ quan quản lý
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {bannedSubstances.map((sub) => (
                  <div
                    key={sub.name}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      background: '#fff',
                      border: '1px solid #FCA5A5'
                    }}
                  >
                    <div style={{ fontWeight: 800, color: '#DC2626', fontSize: '12.5px' }}>{sub.name}</div>
                    <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>
                      <strong>Quy chuẩn:</strong> {sub.regulation}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#991B1B', marginTop: '2px' }}>
                      <strong>Nguy hại lâm sàng:</strong> {sub.risk}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </WidgetErrorBoundary>
  );
}
