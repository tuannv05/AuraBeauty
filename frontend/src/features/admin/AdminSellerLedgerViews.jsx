import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Store, DollarSign, Award, CheckCircle2, XCircle, AlertTriangle,
  Lock, Unlock, ShieldCheck, Check, X, FileText, ArrowUpRight,
  RefreshCw, Landmark, Shield, Clock, Search, Filter
} from 'lucide-react';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { formatCurrency } from './adminMockData';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminSellerLedgerViews({ subTab = 'merchants', onAddToast }) {
  const [activeSubTab, setActiveSubTab] = useState(subTab); // 'merchants' | 'finance'
  const [shops, setShops] = useState([
    {
      id: 'shop-001',
      name: 'Innisfree Official Store',
      ownerEmail: 'seller@cosmetics.com',
      taxCode: '0312891920',
      cosmeticLicense: '19820/24/CBMP-QLD',
      status: 'APPROVED',
      isOfficialMall: true,
      violationCount: 0,
      totalOrders: 1420
    },
    {
      id: 'shop-002',
      name: 'Some By Mi Vietnam',
      ownerEmail: 'somebymi@seller.com',
      taxCode: '0316889921',
      cosmeticLicense: 'CBMP-HCM-2024-00912',
      status: 'PENDING',
      isOfficialMall: false,
      violationCount: 0,
      totalOrders: 0
    },
    {
      id: 'shop-003',
      name: 'Mỹ Phẩm Trắng Da Cấp Tốc Kem Trộn X',
      ownerEmail: 'kemtron@fake.com',
      taxCode: 'Chưa cung cấp',
      cosmeticLicense: 'Không có số CBMP',
      status: 'BLOCKED',
      isOfficialMall: false,
      violationCount: 3,
      totalOrders: 12
    }
  ]);

  const [finance, setFinance] = useState(() => crossZoneSync?.getFinance ? crossZoneSync.getFinance() : {
    escrowHolding: 38500000,
    totalRevenueAccumulated: 24800000,
    sellerPayableBalance: 34650000,
    pendingWithdrawRequests: [],
    ledgerRecords: []
  });

  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [merchantStatusFilter, setMerchantStatusFilter] = useState('ALL');

  // Reactive sync with crossZoneSync
  useEffect(() => {
    const handleSync = () => {
      if (crossZoneSync?.getFinance) setFinance(crossZoneSync.getFinance());
    };
    const unsubscribe = crossZoneSync?.subscribe ? crossZoneSync.subscribe(handleSync) : () => {};
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleToggleMall = (shopId) => {
    setShops(prev => prev.map(s => {
      if (s.id === shopId) {
        const nextState = !s.isOfficialMall;
        if (onAddToast) {
          onAddToast({
            type: 'success',
            title: nextState ? 'Đã cấp nhãn Official Mall' : 'Đã gỡ nhãn Official Mall',
            message: `Gian hàng ${s.name} ${nextState ? 'đạt chuẩn kiểm định thương hiệu.' : 'đã chuyển sang Shop thường.'}`
          });
        }
        return { ...s, isOfficialMall: nextState };
      }
      return s;
    }));
  };

  const handleApproveShop = (shopId) => {
    setShops(prev => prev.map(s => {
      if (s.id === shopId) {
        if (onAddToast) {
          onAddToast({
            type: 'success',
            title: 'Phê duyệt gian hàng thành công',
            message: `Gian hàng ${s.name} đã được cấp phép kinh doanh trên sàn.`
          });
        }
        return { ...s, status: 'APPROVED', isOfficialMall: true };
      }
      return s;
    }));
  };

  const handleToggleBlock = (shopId) => {
    setShops(prev => prev.map(s => {
      if (s.id === shopId) {
        const isCurrentlyBlocked = s.status === 'BLOCKED';
        const nextStatus = isCurrentlyBlocked ? 'APPROVED' : 'BLOCKED';
        if (onAddToast) {
          onAddToast({
            type: isCurrentlyBlocked ? 'info' : 'warning',
            title: isCurrentlyBlocked ? 'Đã bỏ chặn gian hàng' : 'Đã khóa gian hàng vi phạm',
            message: `Gian hàng ${s.name} hiện ${isCurrentlyBlocked ? 'được phép hoạt động trở lại.' : 'bị đình chỉ toàn sàn do vi phạm chất lượng.'}`
          });
        }
        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  const handleApproveWithdrawal = (wdrId) => {
    if (crossZoneSync?.approveWithdrawal) {
      crossZoneSync.approveWithdrawal(wdrId);
      setFinance(crossZoneSync.getFinance());
      if (onAddToast) {
        onAddToast({
          type: 'success',
          title: 'Đã duyệt lệnh giải ngân ngân hàng',
          message: `Lệnh rút tiền ${wdrId} đã được chuyển khoản qua cổng liên ngân hàng Napas 247.`
        });
      }
    }
  };

  // Mock ledger records if not in sync
  const defaultLedgerEntries = [
    {
      id: 'TXN-LEDGER-901',
      timestamp: '2026-11-22 14:30:15',
      debitAccount: 'Tài khoản Ký quỹ Escrow (Buyer Funds)',
      creditAccount: 'Tài khoản Doanh thu Sàn (10% Fee)',
      amount: 420000,
      description: 'Trích 10% phí hoa hồng sàn cho đơn hàng ORD-7789',
      status: 'POSTED - BALANCED'
    },
    {
      id: 'TXN-LEDGER-902',
      timestamp: '2026-11-22 14:30:15',
      debitAccount: 'Tài khoản Ký quỹ Escrow (Buyer Funds)',
      creditAccount: 'Tài khoản Công nợ Shop (Innisfree 90%)',
      amount: 3780000,
      description: 'Ghi có 90% doanh thu hoàn tất đơn ORD-7789 vào ví Shop',
      status: 'POSTED - BALANCED'
    },
    {
      id: 'TXN-LEDGER-903',
      timestamp: '2026-11-22 11:15:00',
      debitAccount: 'Tài khoản Công nợ Shop (Innisfree)',
      creditAccount: 'Tài khoản Thanh toán Ngân hàng (VCB Outflow)',
      amount: 15000000,
      description: 'Giải ngân lệnh rút tiền WDR-2026-081 về Vietcombank',
      status: 'POSTED - BALANCED'
    }
  ];

  const ledgerRecords = finance?.ledgerRecords?.length > 0 ? finance.ledgerRecords : defaultLedgerEntries;

  const filteredShops = shops.filter(s => {
    const matchStatus = merchantStatusFilter === 'ALL' || s.status === merchantStatusFilter;
    const matchSearch = !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Quản trị Đối tác & Sổ cái">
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
              onClick={() => setActiveSubTab('merchants')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'merchants' ? 800 : 600,
                border: activeSubTab === 'merchants' ? '1px solid #E56B85' : '1px solid #E2E8F0',
                background: activeSubTab === 'merchants' ? '#FCE8EC' : '#fff',
                color: activeSubTab === 'merchants' ? '#E56B85' : '#475569',
                cursor: 'pointer'
              }}
            >
              <Store size={15} />
              <span>Thẩm Định Gian Hàng & Mall KYC</span>
              {shops.filter(s => s.status === 'PENDING').length > 0 && (
                <span style={{ fontSize: '11px', background: '#E56B85', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                  {shops.filter(s => s.status === 'PENDING').length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveSubTab('finance')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: activeSubTab === 'finance' ? 800 : 600,
                border: activeSubTab === 'finance' ? '1px solid #C5A059' : '1px solid #E2E8F0',
                background: activeSubTab === 'finance' ? '#FEF9EE' : '#fff',
                color: activeSubTab === 'finance' ? '#B45309' : '#475569',
                cursor: 'pointer'
              }}
            >
              <DollarSign size={15} />
              <span>Tài Chính, Sổ Cái Kép & Giải Ngân</span>
              {finance?.pendingWithdrawRequests?.length > 0 && (
                <span style={{ fontSize: '11px', background: '#D97706', color: '#fff', padding: '1px 6px', borderRadius: '9999px', fontWeight: 800 }}>
                  {finance.pendingWithdrawRequests.length} lệnh rút
                </span>
              )}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11.5px', background: '#ECFDF5', color: '#047857', padding: '4px 10px', borderRadius: '9999px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={13} /> SỔ CÁI KÉP: DEBIT = CREDIT
            </span>
          </div>
        </div>

        {/* ===================================================================
            VIEW 1: MERCHANTS ACCREDITATION & MALL KYC
        =================================================================== */}
        {activeSubTab === 'merchants' && (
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
                  Danh Sách Gian Hàng & Thẩm Định Pháp Lý Dược Mỹ Phẩm
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Kiểm định Số công bố mỹ phẩm (CBMP), Mã số thuế và cấp quyền gắn huy hiệu OFFICIAL MALL
                </p>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                {['ALL', 'PENDING', 'APPROVED', 'BLOCKED'].map(st => (
                  <button
                    key={st}
                    onClick={() => setMerchantStatusFilter(st)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: merchantStatusFilter === st ? 800 : 600,
                      border: merchantStatusFilter === st ? '1px solid #E56B85' : '1px solid #E2E8F0',
                      background: merchantStatusFilter === st ? '#FCE8EC' : '#fff',
                      color: merchantStatusFilter === st ? '#E56B85' : '#64748B',
                      cursor: 'pointer'
                    }}
                  >
                    {st === 'ALL' ? 'Tất cả' : st === 'PENDING' ? 'Chờ duyệt' : st === 'APPROVED' ? 'Đã duyệt' : 'Đã khóa'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#64748B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 8px' }}>GIAN HÀNG</th>
                    <th style={{ padding: '10px 10px' }}>EMAIL CHỦ SHOP</th>
                    <th style={{ padding: '10px 8px' }}>MÃ SỐ THUẾ</th>
                    <th style={{ padding: '10px 10px' }}>SỐ CÔNG BỐ CBMP</th>
                    <th style={{ padding: '10px 8px', textAlign: 'center' }}>HUY HIỆU MALL</th>
                    <th style={{ padding: '10px 8px', textAlign: 'center' }}>TRẠNG THÁI</th>
                    <th style={{ padding: '10px 10px', textAlign: 'right' }}>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShops.map((shop) => (
                    <tr key={shop.id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                      <td style={{ padding: '12px 8px' }}>
                        <div style={{ fontWeight: 750, color: '#1C1815' }}>{shop.name}</div>
                        <div style={{ fontSize: '10.5px', color: '#94A3B8' }}>Mã: {shop.id}</div>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#475569' }}>
                        {shop.ownerEmail}
                      </td>
                      <td style={{ padding: '12px 8px', color: '#334155', fontWeight: 600 }}>
                        {shop.taxCode}
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{ fontSize: '11px', background: '#F1F5F9', padding: '3px 8px', borderRadius: '6px', color: '#334155', fontWeight: 650 }}>
                          {shop.cosmeticLicense}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleToggleMall(shop.id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '9999px',
                            border: shop.isOfficialMall ? '1px solid #F6D8DF' : '1px solid #E2E8F0',
                            background: shop.isOfficialMall ? '#FCE8EC' : '#fff',
                            color: shop.isOfficialMall ? '#E56B85' : '#94A3B8',
                            fontSize: '11px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Award size={12} />
                          {shop.isOfficialMall ? 'OFFICIAL MALL' : 'Shop thường'}
                        </button>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '9999px',
                            background: shop.status === 'APPROVED' ? '#ECFDF5' : shop.status === 'PENDING' ? '#FEF3C7' : '#FEE2E2',
                            color: shop.status === 'APPROVED' ? '#047857' : shop.status === 'PENDING' ? '#B45309' : '#B91C1C'
                          }}
                        >
                          {shop.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          {shop.status === 'PENDING' && (
                            <button
                              onClick={() => handleApproveShop(shop.id)}
                              className="btn-pill-primary"
                              style={{ fontSize: '11px', padding: '5px 12px', background: '#059669' }}
                            >
                              ✓ Duyệt Mall
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleBlock(shop.id)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '8px',
                              border: shop.status === 'BLOCKED' ? '1px solid #CBD5E1' : '1px solid #FECACA',
                              background: shop.status === 'BLOCKED' ? '#fff' : '#FEF2F2',
                              color: shop.status === 'BLOCKED' ? '#475569' : '#DC2626',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            {shop.status === 'BLOCKED' ? 'Bỏ chặn' : 'Khóa'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===================================================================
            VIEW 2: DOUBLE-ENTRY LEDGER & PAYOUT SETTLEMENT
        =================================================================== */}
        {activeSubTab === 'finance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Top Financial Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              <div
                className="aura-glass-panel"
                style={{
                  padding: '16px 18px',
                  borderRadius: '16px',
                  background: '#fff',
                  border: '1px solid #F6D8DF'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>TÀI KHOẢN KÝ QUỸ ESCROW</div>
                <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815', margin: '6px 0 2px' }}>
                  {formatCurrency(finance.escrowHolding)}
                </div>
                <div style={{ fontSize: '11px', color: '#059669', fontWeight: 650 }}>
                  ✓ Đảm bảo 100% tiền thanh toán người mua
                </div>
              </div>

              <div
                className="aura-glass-panel"
                style={{
                  padding: '16px 18px',
                  borderRadius: '16px',
                  background: '#FDF2F4',
                  border: '1px solid #F6D8DF'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#E56B85' }}>DOANH THU HOA HỒNG SÀN (10%)</div>
                <div style={{ fontSize: '22px', fontWeight: 850, color: '#E56B85', margin: '6px 0 2px' }}>
                  {formatCurrency(finance.totalRevenueAccumulated)}
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                  Đã ghi nhận vĩnh viễn vào tài khoản sàn
                </div>
              </div>

              <div
                className="aura-glass-panel"
                style={{
                  padding: '16px 18px',
                  borderRadius: '16px',
                  background: '#fff',
                  border: '1px solid #F6D8DF'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>CÔNG NỢ PHẢI TRẢ SELLER (90%)</div>
                <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815', margin: '6px 0 2px' }}>
                  {formatCurrency(finance.sellerPayableBalance)}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Sẵn sàng giải ngân khi Shop yêu cầu
                </div>
              </div>
            </div>

            {/* Pending Payout Queue */}
            {finance?.pendingWithdrawRequests && finance.pendingWithdrawRequests.length > 0 && (
              <div
                className="aura-glass-panel"
                style={{
                  padding: '18px 20px',
                  borderRadius: '18px',
                  background: '#F0FDF4',
                  border: '1px solid #BBF7D0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: 800, color: '#166534', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Landmark size={16} /> Lệnh Rút Tiền Ví Shop Chờ Giải Ngân Ngân Hàng
                  </h4>
                  <span style={{ fontSize: '11px', background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: '9999px', fontWeight: 800 }}>
                    {finance.pendingWithdrawRequests.length} YÊU CẦU
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {finance.pendingWithdrawRequests.map((req) => (
                    <div
                      key={req.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: '#fff',
                        border: '1px solid #86EFAC',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 750, color: '#1C1815' }}>{req.shopName || 'Innisfree Official Store'}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          Mã lệnh: {req.id} | Ngân hàng: {req.bankInfo?.bankName || 'Vietcombank'} ({req.bankInfo?.accountNumber || '0071001234567'})
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 850, color: '#16A34A' }}>
                          {formatCurrency(req.amount)}
                        </span>
                        <button
                          onClick={() => handleApproveWithdrawal(req.id)}
                          className="btn-pill-primary"
                          style={{ fontSize: '11.5px', padding: '6px 14px', background: '#16A34A' }}
                        >
                          ✓ Duyệt Chuyển Khoản
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Double-Entry Ledger Table */}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={16} style={{ color: '#E56B85' }} />
                    Sổ Cái Kép Bất Biến (Double-Entry Ledger Audit Trail)
                  </h3>
                  <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                    Quy tắc kế toán: Tổng Nợ (Debit) = Tổng Có (Credit) tuyệt đối — Chỉ ghi thêm (Append-only)
                  </p>
                </div>
                <span style={{ fontSize: '11px', background: '#F1F5F9', color: '#475569', padding: '4px 10px', borderRadius: '8px', fontWeight: 700 }}>
                  Bảng kê 3 bút toán gần nhất
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#64748B', fontWeight: 700 }}>
                      <th style={{ padding: '8px 6px' }}>MÃ BÚT TOÁN</th>
                      <th style={{ padding: '8px 8px' }}>THỜI GIAN (UTC+7)</th>
                      <th style={{ padding: '8px 10px' }}>TÀI KHOẢN NỢ (DEBIT)</th>
                      <th style={{ padding: '8px 10px' }}>TÀI KHOẢN CÓ (CREDIT)</th>
                      <th style={{ padding: '8px 8px', textAlign: 'right' }}>SỐ TIỀN</th>
                      <th style={{ padding: '8px 10px' }}>DIỄN GIẢI KẾ TOÁN</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>TRẠNG THÁI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledgerRecords.map((entry) => (
                      <tr key={entry.id} style={{ borderBottom: '1px solid #F8FAFC' }}>
                        <td style={{ padding: '10px 6px', fontWeight: 750, color: '#1C1815' }}>{entry.id}</td>
                        <td style={{ padding: '10px 8px', color: '#64748B' }}>{entry.timestamp}</td>
                        <td style={{ padding: '10px 10px', color: '#DC2626', fontWeight: 650 }}>{entry.debitAccount}</td>
                        <td style={{ padding: '10px 10px', color: '#059669', fontWeight: 650 }}>{entry.creditAccount}</td>
                        <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 800, color: '#1C1815' }}>
                          {formatCurrency(entry.amount)}
                        </td>
                        <td style={{ padding: '10px 10px', color: '#475569' }}>{entry.description}</td>
                        <td style={{ padding: '10px 6px', textAlign: 'center' }}>
                          <span style={{ fontSize: '10px', fontWeight: 800, color: '#047857', background: '#D1FAE5', padding: '2px 6px', borderRadius: '4px' }}>
                            {entry.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </WidgetErrorBoundary>
  );
}
