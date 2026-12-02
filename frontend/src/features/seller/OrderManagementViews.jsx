import React from 'react';
import { Settings } from 'lucide-react';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { OrderOperationsWorkspace } from '../orders/OrderOperationsWorkspace';

export function OrderManagementViews(props) {
  if (props.subTab === 'shipping-settings') return <ShippingSettings {...props} />;
  return <OrderOperationsWorkspace user={props.user} shopId={props.currentShop.id} view={props.subTab} onAddToast={props.onAddToast} />;
}

function ShippingSettings({ currentShop, onAddToast }) {
    const settings = crossZoneSync.getShopSettings(currentShop?.id);
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="text-pink-600" size={24} />
            Cài Đặt Vận Chuyển &amp; Kho Đa Điểm
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Thiết lập các kênh vận chuyển khả dụng và quản lý kho hàng kết nối Smart Routing của sàn.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cấu hình kênh giao */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Kênh Vận Chuyển Hoạt Động</h3>
            {[
              { id: 'express2h', name: '⚡ Giao Hàng Hỏa Tốc 2H (Aura Now)', desc: 'Áp dụng nội thành TP.HCM & Hà Nội, giao trong 120 phút.', enabled: true },
              { id: 'standard', name: 'Giao Hàng Tiêu Chuẩn (1-3 ngày)', desc: 'GHTK, SPX, GHN toàn quốc.', enabled: true },
              { id: 'economy', name: 'Giao Hàng Tiết Kiệm (3-5 ngày)', desc: 'Tối ưu chi phí cho kiện hàng nặng.', enabled: false }
            ].map((ch) => (
              <div key={ch.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">{ch.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{ch.desc}</div>
                </div>
                <input
                  type="checkbox"
                  defaultChecked={ch.enabled}
                  onChange={(e) => onAddToast?.({ type: 'info', message: `Đã cập nhật trạng thái kênh ${ch.name}` })}
                  className="rounded border-slate-300 text-pink-600 focus:ring-pink-500 w-4 h-4"
                />
              </div>
            ))}
          </div>

          {/* Kho đa điểm */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Hệ Thống Kho Đa Điểm (Smart Routing)</h3>
            {settings.warehouses.map((wh) => (
              <div key={wh.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between">
                  <strong className="text-xs text-slate-900">{wh.name}</strong>
                  {wh.isDefault && (
                    <span className="px-2.5 py-0.5 text-xs font-bold bg-pink-100 text-pink-700 border border-pink-200 rounded-full">
                      Kho mặc định
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">{wh.address}</p>
              </div>
            ))}
            <button
              onClick={() => onAddToast?.({ type: 'info', message: 'Mở form liên kết thêm kho trung chuyển...' })}
              className="w-full py-2 text-xs font-semibold text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-xl transition"
            >
              + Thêm Điểm Kho Mới
            </button>
          </div>
        </div>
      </div>
    );
}
