import React, { useState, useEffect } from 'react';
import {
  Users, Search, ShieldCheck, Lock, Unlock, AlertTriangle, History, X
} from 'lucide-react';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { WidgetErrorBoundary } from './AdminDashboardView';

const INITIAL_USERS = [
  { id: 'usr-1', email: 'lananh.beauty@gmail.com', name: 'Nguyễn Lan Anh', role: 'BUYER', rank: 'Hạng Kim Cương', status: 'ACTIVE', spent: '18.400.000₫' },
  { id: 'usr-2', email: 'spammer99@junk.com', name: 'Trần Văn Bom Hàng', role: 'BUYER', rank: 'Hạng Chuẩn', status: 'LOCKED', spent: '0₫' },
  { id: 'usr-3', email: 'staff.audit@cosmetics.com', name: 'Lê Thanh (Kiểm Duyệt Viên)', role: 'STAFF_AUDITOR', rank: 'Nhân viên sàn', status: 'ACTIVE', spent: 'N/A' },
  { id: 'usr-4', email: 'staff.finance@cosmetics.com', name: 'Hoàng Minh (Kế Toán Đối Soát)', role: 'STAFF_ACCOUNTANT', rank: 'Nhân viên sàn', status: 'ACTIVE', spent: 'N/A' },
  { id: 'usr-5', email: 'seller@cosmetics.com', name: 'Trần Thị Bán (Innisfree VN)', role: 'SELLER', rank: 'Official Mall', status: 'ACTIVE', spent: 'N/A' }
];

const ROLE_FILTERS = ['ALL', 'BUYER', 'SELLER', 'STAFF_AUDITOR', 'STAFF_ACCOUNTANT'];

export function AdminRbacUsersView({ onAddToast }) {
  const [usersList, setUsersList] = useState(INITIAL_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [lockReason, setLockReason] = useState('');
  const [auditLogs, setAuditLogs] = useState(() => crossZoneSync.getAuditLogs());

  useEffect(() => {
    return crossZoneSync.subscribe(() => {
      setAuditLogs(crossZoneSync.getAuditLogs());
    });
  }, []);

  const filteredUsers = usersList.filter((u) => {
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  const handleConfirmToggleStatus = () => {
    if (!confirmTarget) return;
    const isLocking = confirmTarget.status === 'ACTIVE';
    const nextStatus = isLocking ? 'LOCKED' : 'ACTIVE';

    setUsersList((prev) =>
      prev.map((u) => (u.id === confirmTarget.id ? { ...u, status: nextStatus } : u))
    );

    crossZoneSync.addAuditLog({
      actor: 'Tổng Quản Trị Viên',
      role: 'ROLE_ADMIN',
      action: isLocking ? 'LOCK_ACCOUNT' : 'UNLOCK_ACCOUNT',
      target: confirmTarget.email,
      detail: isLocking
        ? `Khóa tài khoản ${confirmTarget.name}. Lý do: ${lockReason || 'Vi phạm quy chế vận hành sàn'}`
        : `Mở khóa tài khoản ${confirmTarget.name} hoạt động trở lại.`,
      severity: isLocking ? 'WARNING' : 'INFO'
    });

    onAddToast?.({
      type: isLocking ? 'warning' : 'success',
      title: isLocking ? 'Đã khóa tài khoản thành công' : 'Đã mở khóa tài khoản',
      message: `Tài khoản ${confirmTarget.email} hiện ở trạng thái ${nextStatus}.`
    });

    setConfirmTarget(null);
    setLockReason('');
  };

  const handleRoleChange = (userId, nextRole) => {
    const target = usersList.find((u) => u.id === userId);
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    if (target) {
      crossZoneSync.addAuditLog({
        actor: 'Tổng Quản Trị Viên',
        role: 'ROLE_ADMIN',
        action: 'UPDATE_RBAC_ROLE',
        target: target.email,
        detail: `Điều chỉnh phân quyền từ ${target.role} sang ${nextRole}`,
        severity: 'INFO'
      });
      onAddToast?.({ type: 'success', message: `Đã cập nhật vai trò ${target.name} → ${nextRole}` });
    }
  };

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Quản lý Tài khoản & RBAC">
      <div className="space-y-5">
        {/* Main RBAC Panel */}
        <div className="bg-white p-6 rounded-2xl border border-[#F6D8DF] shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Users size={18} className="text-[#E56B85]" />
                Quản Lý Tài Khoản Toàn Sàn &amp; Phân Quyền Vận Hành (RBAC)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Phân định vai trò: Tổng Quản Trị (ADMIN), Kiểm Duyệt Dược Mỹ Phẩm (STAFF_AUDITOR), Kế Toán Đối Soát (STAFF_ACCOUNTANT).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
                <Search size={13} className="text-slate-400 mr-2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm theo tên hoặc email..."
                  className="bg-transparent outline-none w-44 text-slate-800"
                />
              </div>
              <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-0.5">
                {ROLE_FILTERS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      roleFilter === r ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {r === 'ALL' ? 'Tất cả' : r.replace('STAFF_', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="p-3">Tên &amp; Email</th>
                  <th className="p-3">Vai Trò (RBAC)</th>
                  <th className="p-3">Cấp Bậc / Quyền Hạn</th>
                  <th className="p-3">Chi Tiêu</th>
                  <th className="p-3">Trạng Thái</th>
                  <th className="p-3 text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      Không tìm thấy tài khoản nào khớp bộ lọc hiện tại.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-500">{u.email}</div>
                      </td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="text-[11px] font-bold bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-slate-800"
                        >
                          <option value="BUYER">BUYER</option>
                          <option value="SELLER">SELLER</option>
                          <option value="STAFF_AUDITOR">STAFF_AUDITOR</option>
                          <option value="STAFF_ACCOUNTANT">STAFF_ACCOUNTANT</option>
                        </select>
                      </td>
                      <td className="p-3 font-semibold text-slate-700">{u.rank}</td>
                      <td className="p-3 font-bold text-[#E56B85]">{u.spent}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => {
                            setConfirmTarget(u);
                            setLockReason('');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 border transition ${
                            u.status === 'ACTIVE'
                              ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {u.status === 'ACTIVE' ? <Lock size={12} /> : <Unlock size={12} />}
                          {u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Operations Audit Trail */}
        <div className="bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm space-y-3">
          <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <History size={16} className="text-[#E56B85]" />
            Nhật Ký Kiểm Toán &amp; Điều Phối Vận Hành (Audit Trail)
          </h4>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                      {log.action}
                    </span>
                    <strong className="text-slate-900">{log.actor}</strong>
                    <span className="text-[10px] text-slate-400">({log.role})</span>
                  </div>
                  <p className="text-slate-600 mt-1">{log.detail}</p>
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mandatory Confirm Modal for Lock / Unlock */}
        {confirmTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {confirmTarget.status === 'ACTIVE' ? 'Xác nhận Khóa tài khoản' : 'Xác nhận Mở khóa tài khoản'}
                    </h4>
                    <p className="text-xs text-slate-500">{confirmTarget.name} ({confirmTarget.email})</p>
                  </div>
                </div>
                <button onClick={() => setConfirmTarget(null)} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                {confirmTarget.status === 'ACTIVE'
                  ? 'Hậu quả: Người dùng sẽ bị thu hồi phiên JWT ngay lập tức và không thể đặt đơn hoặc thao tác quản trị cho đến khi được mở khóa. Hành động này được ghi vào Audit Trail.'
                  : 'Hậu quả: Tài khoản sẽ được khôi phục quyền truy cập sàn ngay lập tức và ghi nhận vào Audit Trail.'}
              </div>

              {confirmTarget.status === 'ACTIVE' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lý do khóa (ghi nhận kiểm toán):</label>
                  <input
                    type="text"
                    value={lockReason}
                    onChange={(e) => setLockReason(e.target.value)}
                    placeholder="VD: Phát hiện tạo đơn ảo / vi phạm chính sách sàn..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:border-rose-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setConfirmTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleConfirmToggleStatus}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold text-white ${
                    confirmTarget.status === 'ACTIVE' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {confirmTarget.status === 'ACTIVE' ? 'Xác nhận Khóa ngay' : 'Xác nhận Mở khóa'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </WidgetErrorBoundary>
  );
}
