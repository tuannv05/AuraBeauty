import React, { useEffect, useState } from 'react';
import { OrderOperationsWorkspace } from '../orders/OrderOperationsWorkspace';

export function AdminOrderDisputeViews({ user, subTab = 'orders', onAddToast }) {
  const [view, setView] = useState(subTab);
  useEffect(() => setView(subTab), [subTab]);
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-3">
      <button className={view === 'orders' ? 'btn-pill-primary' : 'btn-pill-soft'} onClick={() => setView('orders')}>Đơn hàng toàn sàn</button>
      <button className={view === 'disputes' ? 'btn-pill-primary' : 'btn-pill-soft'} onClick={() => setView('disputes')}>Tranh chấp và hoàn tiền</button>
    </div>
    <OrderOperationsWorkspace key={view} user={user} admin view={view} onAddToast={onAddToast} />
  </div>;
}
