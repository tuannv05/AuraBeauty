import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useManagementQuery } from '../catalog/managementApi';
import { orderAction, requestReturn } from './operationsApi';
import { OperationDialog, statusLabel } from './OrderOperationsWorkspace';

export function BuyerOrderOperations({ user, order, onUpdated, onAddToast }) {
  const partsQuery = useManagementQuery(user, user?.accessToken ? '/orders/' + order.orderId + '/sub-orders' : null);
  const disputeQuery = useManagementQuery(user, user?.accessToken ? '/orders/disputes' : null);
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const parts = partsQuery.data || [];
  const disputes = (disputeQuery.data || []).filter(d => d.orderId === order.orderId);
  const reload = () => { partsQuery.reload(); disputeQuery.reload(); };
  useEffect(() => {
    if (!disputes.some(d => d.status === 'REFUND_PENDING') || disputeQuery.loading) return;
    const timer = setTimeout(reload, 3000);
    return () => clearTimeout(timer);
  }, [disputeQuery.data, disputeQuery.loading]);
  function open(part, action) {
    setDialog({ part, action }); setReason(''); setEvidence(''); setError('');
  }
  async function submit() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      if (dialog.action === 'return') await requestReturn(user, dialog.part.id, reason.trim(), evidence.trim());
      else if (dialog.action === 'cancel') await orderAction(user, '/orders/' + order.orderId + '/cancel?' + new URLSearchParams({ reason: reason.trim() }));
      else await orderAction(user, '/orders/sub-orders/' + dialog.part.id + '/deliver');
      setDialog(null);
      reload();
      onUpdated?.();
      onAddToast?.({ type: 'success', message: 'Máy chủ đã ghi nhận yêu cầu.' });
    } catch (err) { setError(err.message || 'Chưa gửi được yêu cầu. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }
  if (!user?.accessToken) return <p className="text-sm">Đăng nhập tài khoản đã đặt đơn để xác nhận nhận hàng hoặc gửi yêu cầu trả hàng.</p>;
  const isReturn = dialog?.action === 'return';
  const isCancel = dialog?.action === 'cancel';
  return <section className="space-y-4 mt-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h4 className="font-bold">Kiện hàng và yêu cầu hỗ trợ</h4>
      <button className="btn-pill-soft" disabled={partsQuery.loading || disputeQuery.loading || busy} onClick={reload}>Làm mới</button></div>
    {(partsQuery.loading || disputeQuery.loading) && <p role="status" className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" />Đang tải kiện hàng…</p>}
    {(partsQuery.error || disputeQuery.error) && <div role="alert"><p>{partsQuery.error || disputeQuery.error}</p><button className="btn-pill-soft" onClick={reload}>Thử lại</button></div>}
    {!partsQuery.loading && !partsQuery.error && !parts.length && <p>Chưa có kiện hàng trong đơn.</p>}
    {parts.map(part => {
      const dispute = disputes.find(d => d.subOrderId === part.id);
      return <div key={part.id} className="border rounded p-4 space-y-3">
        <p className="font-mono text-sm break-all">{part.id}</p><p className="text-sm">{statusLabel(part.status)}</p>
        {dispute && <div className="text-sm space-y-1"><p>Yêu cầu {dispute.id}</p><p>{statusLabel(dispute.status)}</p><p>Lý do: {dispute.reason}</p>
          {dispute.resolution && <p>Kết quả: {dispute.resolution}</p>}
          {dispute.amount != null && <p>Số tiền xử lý: {Number(dispute.amount).toLocaleString('vi-VN')} ₫</p>}
        </div>}
        {part.status === 'SHIPPED' && <button className="btn-pill-primary" disabled={busy} onClick={() => open(part, 'deliver')}>Xác nhận đã nhận kiện</button>}
        {part.status === 'DELIVERED' && !dispute && order.paymentMethod !== 'COD' && <button className="btn-pill-soft" disabled={busy} onClick={() => open(part, 'return')}>Yêu cầu trả hàng / hoàn tiền</button>}
        {part.status === 'DELIVERED' && !dispute && order.paymentMethod === 'COD' && <p className="text-sm">Đơn COD cần liên hệ hỗ trợ để xử lý hoàn tiền.</p>}
      </div>;
    })}
    {['CREATED', 'PENDING_PAYMENT', 'CONFIRMED'].includes(order.status) && <button className="btn-pill-soft" disabled={busy} onClick={() => open(null, 'cancel')}>Yêu cầu hủy đơn</button>}
    {dialog && <div>
      {isReturn && <div className="fixed inset-0 z-[2000] bg-black/40 grid place-items-center p-5">
        <form className="squircle-card p-6 w-full max-w-lg" role="dialog" aria-modal="true" aria-label="Yêu cầu trả hàng" onSubmit={e => { e.preventDefault(); submit(); }} style={{ background: 'var(--canvas-surface)' }}>
          <h3 className="font-bold">Yêu cầu trả hàng / hoàn tiền</h3>
          <p className="text-sm my-3">Số tiền hoàn được máy chủ tính theo tiền hàng thực trả, không gồm phí vận chuyển. Yêu cầu cần được người bán hoặc admin xử lý.</p>
          <label className="block text-sm">Lý do<textarea autoFocus required maxLength={2000} rows={3} className="w-full border rounded p-2 mt-1" value={reason} onChange={e => setReason(e.target.value)} disabled={busy} /></label>
          <label className="block text-sm mt-3">Thông tin bổ sung<textarea maxLength={4000} rows={2} className="w-full border rounded p-2 mt-1" value={evidence} onChange={e => setEvidence(e.target.value)} disabled={busy} /></label>
          {error && <p role="alert" className="text-red-700 text-sm mt-3">{error}</p>}
          <div className="flex justify-end gap-3 mt-4"><button type="button" className="btn-pill-soft" disabled={busy} onClick={() => setDialog(null)}>Quay lại</button>
            <button className="btn-pill-primary" disabled={busy || !reason.trim()}>{busy && <Loader2 size={15} className="animate-spin" />}Gửi yêu cầu</button></div>
        </form>
      </div>}
      {!isReturn && <OperationDialog title={isCancel ? 'Hủy đơn hàng' : 'Xác nhận đã nhận kiện'} description={isCancel ? 'Máy chủ sẽ kiểm tra trạng thái đơn trước khi hủy và xử lý tồn kho liên quan.' : 'Xác nhận bạn đã nhận kiện hàng. Thao tác này có thể kích hoạt hạch toán doanh thu.'}
        busy={busy} error={error} reason={reason} setReason={setReason} requireReason={isCancel} onClose={() => setDialog(null)} onConfirm={submit} />}
    </div>}
  </section>;
}
