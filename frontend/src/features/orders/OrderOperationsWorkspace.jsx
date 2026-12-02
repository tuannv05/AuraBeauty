import React, { useEffect, useState } from 'react';
import { Loader2, Package, RefreshCw, X } from 'lucide-react';
import { useManagementQuery } from '../catalog/managementApi';
import { orderAction } from './operationsApi';

const statusNames = {
  PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPED: 'Đã giao vận chuyển',
  DELIVERED: 'Đã nhận hàng', REJECTED: 'Đã từ chối', CANCELLED: 'Đã hủy',
  RETURN_REQUESTED: 'Yêu cầu trả hàng', OPEN: 'Chờ người bán xử lý', ESCALATED: 'Chờ admin phân xử',
  REFUND_PENDING: 'Đang xử lý hoàn tiền', REFUNDED: 'Đã ghi nhận hoàn tiền', REFUND_FAILED: 'Hoàn tiền cần xử lý lại'
};
export const statusLabel = status => statusNames[status] || status;
const money = amount => Number(amount || 0).toLocaleString('vi-VN') + ' ₫';

export function OperationDialog({ title, description, busy, error, reason, setReason, requireReason = true, onClose, onConfirm }) {
  return <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(28,24,21,.45)', display: 'grid', placeItems: 'center', padding: 20 }}>
    <form role="dialog" aria-modal="true" aria-labelledby="operation-title" onSubmit={e => { e.preventDefault(); onConfirm(); }}
      className="squircle-card" style={{ width: '100%', maxWidth: 480, padding: 24, background: 'var(--canvas-surface)' }}>
      <div className="flex items-center justify-between gap-3"><h3 id="operation-title" className="font-bold">{title}</h3>
        <button type="button" aria-label="Đóng" disabled={busy} onClick={onClose}><X size={18} /></button></div>
      <p className="text-sm my-4">{description}</p>
      {requireReason && <label className="block text-sm">Lý do
        <textarea autoFocus required maxLength={2000} value={reason} onChange={e => setReason(e.target.value)}
          disabled={busy} rows={4} className="w-full mt-2 p-3 border rounded" />
      </label>}
      {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
      <div className="flex justify-end gap-3 mt-5"><button type="button" className="btn-pill-soft" disabled={busy} onClick={onClose}>Quay lại</button>
        <button className="btn-pill-primary" disabled={busy || (requireReason && !reason.trim())}>
          {busy && <Loader2 size={16} className="animate-spin" />} Xác nhận
        </button></div>
    </form>
  </div>;
}

function Lines({ user, id }) {
  const query = useManagementQuery(user, '/orders/sub-orders/' + id + '/lines');
  if (query.loading) return <p className="text-sm flex gap-2"><Loader2 size={14} className="animate-spin" /> Đang tải sản phẩm…</p>;
  if (query.error) return <p role="alert" className="text-sm">{query.error} <button onClick={query.reload}>Thử lại</button></p>;
  return <ul className="text-sm space-y-1">{(query.data || []).map(line => <li key={line.id}>{line.productName} · {line.skuCode} · {line.quantity} × {money(line.unitPrice)}</li>)}</ul>;
}

export function OrderOperationsWorkspace({ user, shopId, admin = false, view = 'orders', onAddToast }) {
  const ordersQuery = useManagementQuery(user, admin ? '/orders/admin/sub-orders' : '/orders/sub-orders/shop/' + shopId);
  const disputesQuery = useManagementQuery(user, '/orders/disputes' + (admin ? '' : '?shopId=' + encodeURIComponent(shopId)));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [expanded, setExpanded] = useState(null);
  const [selected, setSelected] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const orders = ordersQuery.data || [];
  const disputes = disputesQuery.data || [];
  const isDisputes = view === 'return-refund' || view === 'disputes';
  const source = isDisputes ? disputes : orders;
  const query = isDisputes ? disputesQuery : ordersQuery;
  const reload = () => { ordersQuery.reload(); disputesQuery.reload(); };
  useEffect(() => { setSelected([]); setFilter('ALL'); setDialog(null); }, [shopId, view]);
  const pending = disputes.some(d => d.status === 'REFUND_PENDING');
  useEffect(() => {
    if (!pending || disputesQuery.loading) return;
    const timer = setTimeout(reload, 3000);
    return () => clearTimeout(timer);
  }, [pending, disputesQuery.loading, disputesQuery.data]);
  const filtered = source.filter(row => (filter === 'ALL' || row.status === filter) &&
    (!search.trim() || [row.id, row.orderId, row.subOrderId, row.shopId, row.reason].some(value => String(value || '').toLowerCase().includes(search.trim().toLowerCase()))));
  function open(title, description, path, body, requireReason = false) {
    setReason(''); setActionError(''); setDialog({ title, description, path, body, requireReason });
  }
  async function execute() {
    if (busy || !dialog) return;
    setBusy(true); setActionError('');
    try {
      if (dialog.batch) {
        const results = [];
        for (const id of dialog.batch) {
          try { await orderAction(user, '/orders/sub-orders/' + id + '/ship'); results.push({ id }); }
          catch (error) { results.push({ id, error: error.message }); }
        }
        setSelected([]);
        const errors = results.filter(result => result.error);
        if (errors.length) throw new Error('Đã xử lý ' + (results.length - errors.length) + '/' + results.length + ' kiện. ' + errors.map(result => result.id + ': ' + result.error).join(' · '));
      } else {
        const path = dialog.path.endsWith('/reject') ? dialog.path + '?' + new URLSearchParams({ reason: reason.trim() }) : dialog.path;
        await orderAction(user, path, dialog.requireReason ? { ...dialog.body, reason: reason.trim() } : dialog.body);
      }
      setDialog(null);
      onAddToast?.({ type: 'success', message: 'Máy chủ đã ghi nhận thao tác.' });
    } catch (error) { setActionError(error.message || 'Chưa hoàn tất thao tác. Vui lòng thử lại.'); }
    finally { setBusy(false); reload(); }
  }
  const title = isDisputes ? (admin ? 'Tranh chấp và hoàn tiền' : 'Yêu cầu trả hàng và hoàn tiền') : view === 'mass-ship' ? 'Giao hàng loạt' : 'Quản lý đơn hàng';
  return <section className="space-y-5">
    <div className="squircle-card p-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold flex gap-2 items-center"><Package size={22} />{title}</h2>
      <button className="btn-pill-soft" disabled={query.loading || busy} onClick={reload}><RefreshCw size={15} className={query.loading ? 'animate-spin' : ''} /> Làm mới</button>
    </div>
    <div className="flex flex-wrap gap-3">
      <input aria-label="Tìm đơn hoặc yêu cầu" placeholder="Tìm mã đơn, mã kiện, shop hoặc lý do…" value={search} onChange={e => setSearch(e.target.value)} className="border rounded p-2 flex-1 min-w-[220px]" />
      <select aria-label="Trạng thái" value={filter} onChange={e => setFilter(e.target.value)} className="border rounded p-2">
        <option value="ALL">Tất cả trạng thái</option>{[...new Set(source.map(row => row.status))].map(status => <option key={status} value={status}>{statusLabel(status)}</option>)}
      </select>
      {view === 'mass-ship' && <button className="btn-pill-primary" disabled={!selected.length || busy} onClick={() => { setReason(''); setActionError(''); setDialog({ title: 'Giao các kiện đã chọn', description: 'Máy chủ sẽ chuyển ' + selected.length + ' kiện sang đã giao vận chuyển. Các kiện lỗi sẽ được báo riêng.', batch: selected.slice() }); }}>Giao {selected.length} kiện đã chọn</button>}
    </div>
    {query.loading && <div role="status" className="squircle-card p-8 flex items-center gap-2"><Loader2 className="animate-spin" size={20} />Đang tải dữ liệu…</div>}
    {query.error && <div role="alert" className="squircle-card p-6"><p>{query.error}</p><button className="btn-pill-soft mt-3" onClick={reload}>Thử lại</button></div>}
    {!query.loading && !query.error && !filtered.length && <div className="squircle-card p-8 text-center"><p>Chưa có {isDisputes ? 'yêu cầu' : 'đơn hàng'} phù hợp.</p><button className="btn-pill-soft mt-3" onClick={() => { setSearch(''); setFilter('ALL'); reload(); }}>Tải lại danh sách</button></div>}
    {!query.loading && !query.error && <div className="space-y-3">{filtered.map(row => <article key={row.id} className="squircle-card p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0">
        <p className="font-mono text-sm break-all">{row.id}</p><p className="text-xs text-[var(--text-muted)] break-all">Đơn {row.orderId}{admin && ' · Shop ' + row.shopId}</p>
        {isDisputes && <p className="text-xs break-all">Kiện {row.subOrderId}</p>}
      </div><div className="text-right"><strong>{statusLabel(row.status)}</strong><p>{money(isDisputes ? row.amount : row.subTotal)}</p></div></div>
      {isDisputes ? <div className="text-sm space-y-2"><p>Lý do: {row.reason}</p>{row.evidence && <p className="break-words">Thông tin bổ sung: {row.evidence}</p>}{row.resolution && <p>Kết quả: {row.resolution}</p>}</div> :
        <><button className="text-sm underline" onClick={() => setExpanded(expanded === row.id ? null : row.id)}>{expanded === row.id ? 'Thu gọn sản phẩm' : 'Xem sản phẩm'}</button>{expanded === row.id && <Lines user={user} id={row.id} />}</>}
      <div className="flex flex-wrap gap-2">
        {!isDisputes && row.status === 'PENDING' && <button className="btn-pill-primary" disabled={busy} onClick={() => open('Xác nhận đơn', 'Xác nhận có thể chuẩn bị và giao kiện hàng này.', '/orders/sub-orders/' + row.id + '/confirm')}>Xác nhận</button>}
        {!isDisputes && row.status === 'CONFIRMED' && <button className="btn-pill-primary" disabled={busy} onClick={() => open('Giao cho vận chuyển', 'Chuyển kiện sang trạng thái đã bàn giao cho vận chuyển.', '/orders/sub-orders/' + row.id + '/ship')}>Giao hàng</button>}
        {!isDisputes && row.status === 'SHIPPED' && <button className="btn-pill-soft" disabled={busy} onClick={() => open('Xác nhận đã giao', 'Xác nhận kiện đã đến người mua. Thao tác có thể kích hoạt hạch toán doanh thu.', '/orders/sub-orders/' + row.id + '/deliver')}>Đã giao đến người mua</button>}
        {!isDisputes && ['PENDING', 'CONFIRMED'].includes(row.status) && <button className="btn-pill-soft" disabled={busy} onClick={() => open('Từ chối kiện hàng', 'Kiện sẽ bị từ chối và máy chủ xử lý phần tồn kho liên quan.', '/orders/sub-orders/' + row.id + '/reject', {}, true)}>Từ chối</button>}
        {!isDisputes && view === 'mass-ship' && row.status === 'CONFIRMED' && <label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={selected.includes(row.id)} onChange={e => setSelected(prev => e.target.checked ? [...prev, row.id] : prev.filter(id => id !== row.id))} disabled={busy} />Chọn giao</label>}
        {isDisputes && !admin && ['OPEN', 'REFUND_FAILED'].includes(row.status) && <button className="btn-pill-primary" disabled={busy} onClick={() => open('Chấp thuận hoàn tiền', 'Hoàn phần tiền hàng thực trả, không gồm phí vận chuyển. Tồn kho chỉ được bổ sung sau khi người bán kiểm nhận hàng trả. Trạng thái cuối được cập nhật sau khi thanh toán xử lý.', '/orders/sub-orders/' + row.subOrderId + '/refund', {}, true)}>Chấp thuận hoàn tiền</button>}
        {isDisputes && !admin && row.status === 'OPEN' && <button className="btn-pill-soft" disabled={busy} onClick={() => open('Chuyển admin phân xử', 'Yêu cầu sẽ chuyển sang hàng chờ của quản trị viên.', '/orders/disputes/' + row.id + '/escalate', {}, true)}>Yêu cầu phân xử</button>}
        {isDisputes && admin && ['OPEN', 'ESCALATED', 'REFUND_FAILED'].includes(row.status) && <>
          <button className="btn-pill-primary" disabled={busy} onClick={() => open('Phán quyết hoàn tiền', 'Hoàn phần tiền hàng thực trả, không gồm phí vận chuyển. Tồn kho chờ người bán kiểm nhận hàng trả. Kết quả thanh toán được cập nhật sau khi xử lý.', '/orders/disputes/' + row.id + '/resolve', { decision: 'REFUND' }, true)}>Hoàn tiền cho người mua</button>
          <button className="btn-pill-soft" disabled={busy} onClick={() => open('Từ chối yêu cầu hoàn tiền', 'Đóng yêu cầu và giữ trạng thái đã giao của kiện hàng.', '/orders/disputes/' + row.id + '/resolve', { decision: 'REJECT' }, true)}>Từ chối hoàn tiền</button>
        </>}
      </div>
    </article>)}</div>}
    {dialog && <OperationDialog {...dialog} requireReason={Boolean(dialog.requireReason)} busy={busy} error={actionError} reason={reason} setReason={setReason} onClose={() => { if (!busy) setDialog(null); }} onConfirm={execute} />}
  </section>;
}
