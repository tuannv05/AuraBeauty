import React, { useState } from 'react';
import { Tag, Zap, Plus, AlertTriangle, X, CheckCircle2 } from 'lucide-react';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { formatCurrency } from './adminMockData';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminCampaignsView({ onAddToast }) {
  const [platformVouchers, setPlatformVouchers] = useState([
    { code: 'BEAUTYFEST50K', title: 'Siêu Sale Toàn Sàn Giảm 50k', minSpend: 399000, discount: 50000, type: 'PLATFORM', used: 412, quota: 1000, status: 'ACTIVE' },
    { code: 'FREESHIPMAX', title: 'Freeship Toàn Quốc Không Giới Hạn', minSpend: 149000, discount: 30000, type: 'FREESHIP', used: 890, quota: 1500, status: 'ACTIVE' }
  ]);

  const [flashSaleSlots, setFlashSaleSlots] = useState([
    { id: 'FS-1', time: '00:00 - 02:00', title: 'Deal Nửa Đêm (Midnight Flash Sale)', itemsCount: 45, status: 'ENDED' },
    { id: 'FS-2', time: '12:00 - 14:00', title: 'Khung Giờ Vàng Nghỉ Trưa', itemsCount: 88, status: 'ACTIVE' },
    { id: 'FS-3', time: '20:00 - 22:00', title: 'Đêm Hội Săn Sale Mỹ Phẩm', itemsCount: 120, status: 'UPCOMING' }
  ]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({ code: '', title: '', minSpend: '299000', discount: '40000', type: 'PLATFORM', quota: '500' });
  const [confirmEndSlot, setConfirmEndSlot] = useState(null);

  const handleCreateVoucher = (e) => {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase();
    if (!cleanCode || !form.title.trim()) {
      onAddToast?.({ type: 'error', message: 'Vui lòng nhập mã và tiêu đề Voucher.' });
      return;
    }
    const newVoucher = {
      code: cleanCode,
      title: form.title.trim(),
      minSpend: Number(form.minSpend) || 0,
      discount: Number(form.discount) || 0,
      type: form.type,
      used: 0,
      quota: Number(form.quota) || 500,
      status: 'ACTIVE'
    };
    setPlatformVouchers((prev) => [newVoucher, ...prev]);
    crossZoneSync.addAuditLog({
      actor: 'Tổng Quản Trị Viên',
      role: 'ROLE_ADMIN',
      action: 'CREATE_PLATFORM_VOUCHER',
      target: cleanCode,
      detail: `Phát hành Voucher toàn sàn ${cleanCode} giảm ${formatCurrency(newVoucher.discount)} (Đơn từ ${formatCurrency(newVoucher.minSpend)}).`,
      severity: 'INFO'
    });
    onAddToast?.({ type: 'success', message: `Đã phát hành Voucher toàn sàn ${cleanCode}!` });
    setForm({ code: '', title: '', minSpend: '299000', discount: '40000', type: 'PLATFORM', quota: '500' });
    setShowCreateForm(false);
  };

  const handleConfirmEndFlashSale = () => {
    if (!confirmEndSlot) return;
    setFlashSaleSlots((prev) =>
      prev.map((f) => (f.id === confirmEndSlot.id ? { ...f, status: 'ENDED' } : f))
    );
    crossZoneSync.addAuditLog({
      actor: 'Tổng Quản Trị Viên',
      role: 'ROLE_ADMIN',
      action: 'END_FLASH_SALE',
      target: confirmEndSlot.time,
      detail: `Kết thúc sớm khung giờ Flash Sale "${confirmEndSlot.title}".`,
      severity: 'WARNING'
    });
    onAddToast?.({ type: 'warning', message: `Đã kết thúc khung giờ Flash Sale ${confirmEndSlot.time}.` });
    setConfirmEndSlot(null);
  };

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Chiến dịch Marketing">
      <div className="space-y-5">
        {/* Platform Vouchers */}
        <div className="bg-white p-6 rounded-2xl border border-[#F6D8DF] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Tag size={18} className="text-[#E56B85]" />
                Mã Giảm Giá Toàn Sàn (Platform Vouchers) &amp; Freeship
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Chi phí trợ giá được hạch toán trực tiếp từ ngân sách Marketing sàn, không trừ vào 90% doanh thu Seller.
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-[#E56B85] hover:bg-rose-600 inline-flex items-center gap-1.5 transition"
            >
              <Plus size={14} /> Tạo Voucher Mới
            </button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateVoucher} className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                placeholder="Mã Voucher (VD: AURA1212)"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500 font-mono uppercase"
              />
              <input
                type="text"
                placeholder="Tiêu đề chiến dịch"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500"
              />
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
              >
                <option value="PLATFORM">Trợ giá Toàn Sàn</option>
                <option value="FREESHIP">Freeship Xtra</option>
                <option value="MALL_EXCLUSIVE">Độc quyền Official Mall</option>
              </select>
              <input
                type="number"
                placeholder="Đơn tối thiểu (VND)"
                value={form.minSpend}
                onChange={(e) => setForm({ ...form, minSpend: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
              />
              <input
                type="number"
                placeholder="Mức giảm (VND)"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none"
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800">
                  Phát hành ngay
                </button>
                <button type="button" onClick={() => setShowCreateForm(false)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold">
                  Hủy
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {platformVouchers.map((v) => {
              const pct = Math.min(100, Math.round((v.used / Math.max(1, v.quota)) * 100));
              return (
                <div key={v.code} className="border-2 border-dashed border-pink-300 rounded-2xl p-4 bg-pink-50/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-pink-700">{v.code}</span>
                    <span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">{v.type}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-900">{v.title}</h4>
                  <p className="text-xs text-slate-600">
                    Giảm <strong className="text-rose-600">{formatCurrency(v.discount)}</strong> cho đơn từ <strong>{formatCurrency(v.minSpend)}</strong>
                  </p>
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Đã dùng: {v.used}/{v.quota} lượt</span>
                      <strong className="text-slate-800">{pct}%</strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-pink-100 overflow-hidden">
                      <div className="h-full bg-pink-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Flash Sale Slots */}
        <div className="bg-white p-6 rounded-2xl border border-[#F6D8DF] shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Zap size={18} className="text-amber-500" />
            Điều Phối Khung Giờ Flash Sale Toàn Sàn
          </h3>
          <div className="space-y-3">
            {flashSaleSlots.map((f) => (
              <div key={f.id} className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {f.time} — {f.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Đã duyệt <strong>{f.itemsCount} sản phẩm</strong> từ các gian hàng Mall tham gia
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                      f.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700'
                        : f.status === 'UPCOMING'
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {f.status}
                  </span>
                  {f.status === 'ACTIVE' && (
                    <button
                      onClick={() => setConfirmEndSlot(f)}
                      className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold hover:bg-rose-100"
                    >
                      Kết thúc sớm
                    </button>
                  )}
                  {f.status === 'UPCOMING' && (
                    <button
                      onClick={() => {
                        setFlashSaleSlots((prev) => prev.map((x) => (x.id === f.id ? { ...x, status: 'ACTIVE' } : x)));
                        onAddToast?.({ type: 'success', message: `Đã kích hoạt khung giờ Flash Sale ${f.time}!` });
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 inline-flex items-center gap-1"
                    >
                      <CheckCircle2 size={12} /> Mở ngay
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Confirm Modal for Ending Active Flash Sale */}
        {confirmEndSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">Xác nhận Kết thúc Flash Sale sớm</h4>
                    <p className="text-xs text-slate-500">{confirmEndSlot.time} — {confirmEndSlot.title}</p>
                  </div>
                </div>
                <button onClick={() => setConfirmEndSlot(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>
              <p className="text-xs text-slate-600 bg-rose-50 border border-rose-200 p-3 rounded-xl">
                Hậu quả: Toàn bộ {confirmEndSlot.itemsCount} sản phẩm đang chạy Flash Sale sẽ quay về giá gốc ngay lập tức trên gian hàng Buyer.
              </p>
              <div className="flex justify-end gap-2">
                <button onClick={() => setConfirmEndSlot(null)} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100">
                  Hủy
                </button>
                <button onClick={handleConfirmEndFlashSale} className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-rose-600 hover:bg-rose-700">
                  Xác nhận Kết thúc
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </WidgetErrorBoundary>
  );
}
