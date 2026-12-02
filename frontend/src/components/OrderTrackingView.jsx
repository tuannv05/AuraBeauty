import React, { useEffect, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { lookupOrder } from '../api';
import { BuyerOrderOperations } from '../features/orders/BuyerOrderOperations';
import { statusLabel } from '../features/orders/OrderOperationsWorkspace';

export default function OrderTrackingView({ initialOrderId = '', initialPhone = '', user, onAddToast, onNavigateHome }) {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  async function lookup(id = orderId, number = phone) {
    if (loading) return;
    if (!id.trim()) { setError('Vui lòng nhập mã đơn hàng.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const response = await lookupOrder(id, number, user);
      if (!response.success) throw new Error(response.message);
      setResult(response.data);
    } catch (err) { setError(err.message || 'Chưa tải được thông tin đơn hàng.'); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    setOrderId(initialOrderId);
    setPhone(initialPhone);
    if (initialOrderId) lookup(initialOrderId, initialPhone);
  }, [initialOrderId, initialPhone, user?.accessToken]);
  return <div style={{ maxWidth: 900, margin: '24px auto', padding: '0 16px 60px' }} className="space-y-5">
    <section className="squircle-card p-6">
      <h2 className="text-xl font-bold mb-4">Tra cứu đơn hàng</h2>
      <form onSubmit={e => { e.preventDefault(); lookup(); }} className="flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-[200px] text-sm">Mã đơn hàng
          <input className="w-full border rounded p-2 mt-1" value={orderId} onChange={e => setOrderId(e.target.value)} required placeholder="Mã trên xác nhận đặt hàng" disabled={loading} />
        </label>
        <label className="flex-1 min-w-[180px] text-sm">Số điện thoại nhận hàng
          <input className="w-full border rounded p-2 mt-1" value={phone} onChange={e => setPhone(e.target.value)} disabled={loading} placeholder={user ? 'Nhập nếu cần đối chiếu' : 'Bắt buộc khi chưa đăng nhập'} />
        </label>
        <button className="btn-pill-primary" disabled={loading}>{loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}Tra cứu</button>
      </form>
      {error && <div role="alert" className="mt-4 text-sm"><p>{error}</p><button className="btn-pill-soft mt-2" disabled={loading} onClick={() => lookup()}>Thử lại</button></div>}
    </section>
    {loading && <p role="status" className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" />Đang tải đơn hàng…</p>}
    {!loading && !result && !error && <p>Nhập mã đơn để xem trạng thái và các kiện hàng.</p>}
    {result && <section className="squircle-card p-6 space-y-4">
      <div className="flex flex-wrap justify-between gap-3"><h3 className="font-mono break-all">{result.orderId}</h3><strong>{statusLabel(result.status)}</strong></div>
      <p className="text-sm">Đặt lúc {result.orderDate || new Date(result.createdAt).toLocaleString('vi-VN')}</p>
      {result.totalAmount != null && <p>Tổng đơn: <strong>{Number(result.totalAmount).toLocaleString('vi-VN')} ₫</strong></p>}
      <ul className="space-y-2">{(result.items || []).map((item, index) => <li key={item.id || index} className="border-b pb-2 text-sm">
        <p>{item.productName}</p><p>{item.variantTitle || item.skuCode} · {item.quantity} × {Number(item.price ?? item.unitPrice).toLocaleString('vi-VN')} ₫</p>
      </li>)}</ul>
      {result.recipientName && <p className="text-sm">{result.recipientName} · {result.phone?.replace(/(\d{4})\d{3}(\d{3})/, '$1***$2')}<br />{result.shippingAddress}</p>}
      <BuyerOrderOperations key={result.orderId} user={user} order={result} onUpdated={() => lookup(result.orderId, phone)} onAddToast={onAddToast} />
    </section>}
    <button className="btn-pill-soft" onClick={onNavigateHome}>Về trang chủ</button>
  </div>;
}
