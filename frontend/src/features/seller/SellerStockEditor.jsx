import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { managementRequest, useManagementQuery } from '../catalog/managementApi';

export function SellerStockEditor({ user, product, onClose }) {
  const variants = product.variants || [];
  const [sku, setSku] = useState(variants.find(v => v.skuCode)?.skuCode || '');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const path = sku ? '/inventory/' + encodeURIComponent(sku) : null;
  const stock = useManagementQuery(user, path);
  const matches = stock.data?.productId === product.id && stock.data?.shopId === product.shopId;
  async function save(event) {
    event.preventDefault();
    if (saving || !matches) return;
    setSaving(true);
    setMessage('');
    try {
      await managementRequest(user, path + '/stock?onHand=' + encodeURIComponent(amount), { method: 'PUT' });
      setMessage('Đã cập nhật tồn kho.');
      setAmount('');
      stock.reload();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <section aria-label="Nhập tồn kho" className="space-y-3 border rounded-lg p-4 bg-white">
      <div className="flex justify-between"><strong>Nhập tồn kho · {product.name}</strong><button type="button" onClick={onClose} disabled={saving}>Đóng</button></div>
      <label>SKU <select value={sku} disabled={saving} onChange={e => { setSku(e.target.value); setAmount(''); setMessage(''); }}>
        {variants.filter(v => v.skuCode).map(v => <option key={v.skuCode} value={v.skuCode}>{v.name} · {v.skuCode}</option>)}
      </select></label>
      {stock.loading && <span role="status">Đang tải tồn kho…</span>}
      {(stock.error || (!stock.loading && !matches)) && <p role="alert">{stock.error || 'Kho chưa đồng bộ SKU của sản phẩm này.'} <button type="button" onClick={stock.reload}>Thử lại</button></p>}
      {matches && <form onSubmit={save} className="flex items-center gap-3 flex-wrap">
        <span>Hiện có {stock.data.onHand} · Đang giữ {stock.data.reserved}</span>
        <label>Tổng tồn mới <input type="number" min={stock.data.reserved} max="2147483647" required step="1" value={amount} onChange={e => setAmount(e.target.value)} className="border rounded p-1" /></label>
        <button className="btn-pill-primary" disabled={saving || !amount}>{saving && <Loader2 className="inline animate-spin" size={14} />} Lưu tồn kho</button>
      </form>}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
