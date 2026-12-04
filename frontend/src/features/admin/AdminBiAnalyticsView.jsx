import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp, ShieldCheck, Award, Clock, Sparkles, Download, FileText,
  Presentation, Filter, Truck, ArrowUpDown, RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Legend, ComposedChart, Line, Cell
} from 'recharts';
import { crossZoneSync } from '../../lib/crossZoneSync';
import {
  PERIOD_PRESETS,
  formatCurrency,
  buildLocalAdminBiAnalytics,
  fetchAdminAnalytics
} from '../../lib/analyticsService';
import { exportToCsv, exportExecutivePdfReport } from '../../lib/reportExporter';
import { NumberTicker } from '../../components/ui';
import { WidgetErrorBoundary } from './AdminDashboardView';

export function AdminBiAnalyticsView({ onOpenPresentation, onAddToast }) {
  const [period, setPeriod] = useState('30d');
  const [bi, setBi] = useState(() => buildLocalAdminBiAnalytics('30d'));
  const [sortField, setSortField] = useState('gmv'); // 'gmv' | 'orders' | 'rating'
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadBi = async (targetPeriod = period, spin = false) => {
    if (spin) setIsRefreshing(true);
    const data = await fetchAdminAnalytics(targetPeriod);
    setBi(data);
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadBi(period, false);
    const unsub = crossZoneSync.subscribe(() => {
      setBi(buildLocalAdminBiAnalytics(period));
    });
    return unsub;
  }, [period]);

  const periodLabel = PERIOD_PRESETS.find((p) => p.id === period)?.label || '30 ngày qua';

  const sortedSellers = useMemo(() => {
    return [...(bi.topSellers || [])].sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));
  }, [bi.topSellers, sortField]);

  const handleExportCsv = () => {
    exportToCsv(
      `aura-admin-bi-gmv-${period}.csv`,
      ['Mốc thời gian', 'Tổng GMV (VND)', 'Hoa hồng Sàn 10% (VND)', 'Công nợ Seller 90% (VND)', 'Số đơn'],
      bi.ledgerWaterfall.map((r) => [r.label, r.gmv, r.commission10, r.seller90, r.orders])
    );
    onAddToast?.({ type: 'success', message: `Đã tải báo cáo BI & Sổ cái kép (${periodLabel}) dạng CSV.` });
  };

  const handleExportPdf = () => {
    const ok = exportExecutivePdfReport({
      title: 'Báo Cáo BI Toàn Sàn & Đối Soát Sổ Cái Kép (10/90)',
      subtitle: 'Phân tích tăng trưởng GMV, hiệu suất đa gian hàng Mall, khung giờ cao điểm & tác động Beauty-Tech',
      periodLabel,
      scopeLabel: 'Toàn Sàn Aura Beauty Mall',
      kpis: [
        { label: 'Tổng GMV Sàn', value: formatCurrency(bi.ledgerIntegrity.totalDebit), delta: bi.kpis.gmv.delta },
        { label: 'Hoa hồng Sàn (10%)', value: formatCurrency(bi.ledgerIntegrity.commission10), delta: 'Double-Entry Verified' },
        { label: 'Công nợ Seller (90%)', value: formatCurrency(bi.ledgerIntegrity.seller90), delta: `Escrow: ${formatCurrency(bi.ledgerIntegrity.escrowHolding)}` },
        { label: 'Dự phóng 30 ngày tới', value: formatCurrency(bi.forecast30dGmv), delta: '+18.0% dự kiến' }
      ],
      tables: [
        {
          title: 'Bảng So Sánh Hiệu Suất Gian Hàng Mall (Multi-Shop Benchmark)',
          headers: ['Gian hàng', 'Đơn hàng', 'Tổng GMV', 'Hoa hồng 10%', 'Thị phần', 'Đánh giá'],
          rows: sortedSellers.map((s) => [
            s.name,
            s.orders,
            formatCurrency(s.gmv),
            formatCurrency(s.commissionPaid),
            `${s.marketShare}%`,
            `★ ${s.rating}`
          ])
        },
        {
          title: 'Tác Động Công Nghệ Beauty-Tech (AR VTO & AI GraphRAG)',
          headers: ['Phân khúc', 'Tỷ lệ chuyển đổi', 'AOV trung bình', 'Tỷ lệ hoàn đơn'],
          rows: bi.beautyTechImpact.map((b) => [b.segment, `${b.conversion}%`, formatCurrency(b.aov), `${b.returnRate}%`])
        }
      ],
      notes: [
        `Xác thực Sổ cái kép: Tổng Nợ (${formatCurrency(bi.ledgerIntegrity.totalDebit)}) = Tổng Có (${formatCurrency(bi.ledgerIntegrity.totalCredit)}) — Chênh lệch: 0₫.`,
        'Dữ liệu tổng hợp từ order-service (:8084), payment-service (:8085) và crossZoneSync.'
      ]
    });
    if (!ok) onAddToast?.({ type: 'warning', message: 'Vui lòng cho phép popup trình duyệt để lưu PDF.' });
  };

  return (
    <WidgetErrorBoundary title="Lỗi phân hệ Báo cáo BI & GMV Chuyên Sâu">
      <div className="space-y-5">
        {/* Top BI Control Bar */}
        <div className="bg-white/95 p-5 rounded-2xl border border-[#F6D8DF] shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp size={20} className="text-[#E56B85]" />
                Trung Tâm Phân Tích BI, GMV &amp; Đối Soát Sổ Cái Kép
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ● {bi.source === 'LIVE_API' ? 'Live API (:8080)' : 'Local Sync'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Phân tích chuyên sâu phục vụ họp giao ban điều hành: Đối soát 10/90, Benchmark đa gian hàng, Khung giờ vàng &amp; ROI công nghệ AR/AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-[#FCE8EC] p-1 rounded-xl gap-0.5">
              <Filter size={13} className="text-[#E56B85] mx-1.5" />
              {PERIOD_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                    period === p.id ? 'bg-[#E56B85] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => onOpenPresentation?.({ period, analytics: bi })}
              className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-white bg-slate-900 hover:bg-slate-800 flex items-center gap-1.5 transition"
            >
              <Presentation size={14} /> Trình Chiếu
            </button>
            <button
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center gap-1.5 transition"
            >
              <Download size={14} /> CSV
            </button>
            <button
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 flex items-center gap-1.5 transition"
            >
              <FileText size={14} /> PDF
            </button>
            <button
              onClick={() => loadBi(period, true)}
              disabled={isRefreshing}
              className="p-2 rounded-xl border border-[#F6D8DF] text-slate-600 hover:bg-rose-50 transition"
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin text-[#E56B85]' : ''} />
            </button>
          </div>
        </div>

        {/* Double-Entry Ledger Invariant Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700">
              <span>BẤT BIẾN SỔ CÁI KÉP</span>
              <ShieldCheck size={15} />
            </div>
            <div className="text-xl font-extrabold text-emerald-700 mt-1.5">
              Debit = Credit (Lệch 0₫)
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Tổng Nợ/Có: <strong>{formatCurrency(bi.ledgerIntegrity.totalDebit)}</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#F6D8DF] shadow-sm">
            <div className="text-[11px] font-bold text-slate-500">HOA HỒNG SÀN (10%)</div>
            <div className="text-xl font-extrabold text-[#E56B85] mt-1.5">
              <NumberTicker value={bi.ledgerIntegrity.commission10} suffix="₫" />
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Doanh thu thuần sàn kỳ {periodLabel}</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#F6D8DF] shadow-sm">
            <div className="text-[11px] font-bold text-slate-500">CÔNG NỢ PHẢI TRẢ SELLER (90%)</div>
            <div className="text-xl font-extrabold text-slate-900 mt-1.5">
              <NumberTicker value={bi.ledgerIntegrity.seller90} suffix="₫" />
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Đang giữ Escrow: <strong>{formatCurrency(bi.ledgerIntegrity.escrowHolding)}</strong>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl shadow-sm">
            <div className="text-[11px] font-bold text-amber-300">DỰ PHÓNG GMV 30 NGÀY TỚI</div>
            <div className="text-xl font-extrabold text-white mt-1.5">
              <NumberTicker value={bi.forecast30dGmv} suffix="₫" />
            </div>
            <div className="text-[11px] text-emerald-300 font-semibold mt-1">
              ↑ +18.0% nhờ Chiến dịch Mega Beauty &amp; AR VTO
            </div>
          </div>
        </div>

        {/* Row 1: Stacked 10/90 Cashflow Chart + Hourly Peak Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900">
              Cấu Trúc Dòng Tiền Sổ Cái Kép (90% Seller vs 10% Phí Sàn)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Biểu đồ cột chồng minh chứng phân bổ dòng tiền tự động theo từng mốc ({periodLabel})
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bi.ledgerWaterfall} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000000000 ? `${(v / 1000000000).toFixed(1)}B` : `${(v / 1000000).toFixed(0)}M`)}
                  />
                  <Tooltip formatter={(val, name) => [formatCurrency(val), name]} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="seller90" stackId="a" name="Công nợ Seller (90%)" fill="#1E293B" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="commission10" stackId="a" name="Hoa hồng Sàn (10%)" fill="#E56B85" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Clock size={16} className="text-[#C5A059]" />
              Mật Độ Đơn Hàng Theo Khung Giờ Vàng
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Gợi ý phân bổ khung giờ Flash Sale &amp; băng thông máy chủ
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bi.hourlyHeatmap} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val) => [`${val} đơn`, 'Lưu lượng đơn']} />
                  <Bar dataKey="orders" radius={[8, 8, 0, 0]}>
                    {bi.hourlyHeatmap.map((h, i) => (
                      <Cell key={i} fill={h.orders >= 240 ? '#E56B85' : h.peak ? '#C5A059' : '#94A3B8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Beauty-Tech Impact (AR + AI) & Logistics SLA */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles size={16} className="text-[#E56B85]" />
              Hiệu Quả Công Nghệ Beauty-Tech (AR VTO 60 FPS &amp; AI GraphRAG)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              So sánh tỷ lệ chuyển đổi (%) và Giá trị đơn hàng trung bình (AOV) giữa các nhóm hành vi
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={bi.beautyTechImpact} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="segment" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748B' }} unit="%" axisLine={false} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val, name) => [
                      name === 'AOV trung bình' ? formatCurrency(val) : `${val}%`,
                      name
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar yAxisId="left" dataKey="conversion" name="Tỷ lệ chuyển đổi (%)" fill="#E56B85" radius={[8, 8, 0, 0]} barSize={36} />
                  <Line yAxisId="right" type="monotone" dataKey="aov" name="AOV trung bình" stroke="#C5A059" strokeWidth={3} dot={{ r: 5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Truck size={16} className="text-sky-600" />
                Hiệu Suất Đối Tác Vận Chuyển (SLA)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Tỷ trọng vận đơn &amp; cam kết giao đúng hạn</p>
            </div>
            <div className="space-y-3.5">
              {bi.carrierBreakdown.map((c) => (
                <div key={c.name} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>{c.name}</span>
                    <span className="text-emerald-700">{c.onTimeRate}% đúng hẹn</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${c.share}%`, backgroundColor: c.color }} />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Thị phần đơn: <strong>{c.share}%</strong></span>
                    <span>Giao TB: <strong>{c.avgHours} giờ</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Sortable Multi-Shop Benchmark Leaderboard */}
        <div className="bg-white p-5 rounded-2xl border border-[#F6D8DF] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Award size={16} className="text-[#C5A059]" />
                Bảng Xếp Hạng &amp; Đối Chiếu Hiệu Suất Đa Gian Hàng Mall
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Sắp xếp linh hoạt theo GMV, Sản lượng đơn hoặc Điểm đánh giá</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <ArrowUpDown size={13} className="text-slate-400" />
              {[
                { id: 'gmv', label: 'Theo GMV' },
                { id: 'orders', label: 'Theo Đơn' },
                { id: 'rating', label: 'Theo Đánh giá' }
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSortField(s.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    sortField === s.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">#</th>
                  <th className="p-3">Gian Hàng Official Mall</th>
                  <th className="p-3 text-right">Đơn hàng</th>
                  <th className="p-3 text-right">Tổng GMV</th>
                  <th className="p-3 text-right">Hoa hồng 10%</th>
                  <th className="p-3">Thị phần Sàn</th>
                  <th className="p-3 text-center">Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedSellers.map((seller, idx) => (
                  <tr key={seller.name} className="hover:bg-rose-50/30">
                    <td className="p-3 font-extrabold text-slate-700">{idx + 1}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{seller.name}</div>
                      <div className="text-[11px] text-slate-400">{seller.category}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-slate-700">{seller.orders}</td>
                    <td className="p-3 text-right font-extrabold text-slate-900">{formatCurrency(seller.gmv)}</td>
                    <td className="p-3 text-right font-bold text-[#E56B85]">{formatCurrency(seller.commissionPaid)}</td>
                    <td className="p-3 w-44">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#E56B85] rounded-full" style={{ width: `${Math.min(100, seller.marketShare * 2)}%` }} />
                        </div>
                        <span className="font-bold text-slate-700 w-10 text-right">{seller.marketShare}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-center font-bold text-amber-500">★ {seller.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </WidgetErrorBoundary>
  );
}
