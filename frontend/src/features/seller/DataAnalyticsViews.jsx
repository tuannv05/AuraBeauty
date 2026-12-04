import React, { useState, useEffect } from 'react';
import {
  BarChart2, TrendingUp, Sparkles, AlertTriangle, Award,
  Download, FileText, Presentation, Filter, ShieldCheck, Package
} from 'lucide-react';
import {
  ResponsiveContainer, ComposedChart, Area, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Cell, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, Legend
} from 'recharts';
import { crossZoneSync } from '../../lib/crossZoneSync';
import {
  PERIOD_PRESETS,
  formatCurrency,
  buildLocalSellerAnalytics,
  fetchSellerAnalytics
} from '../../lib/analyticsService';
import { exportToCsv, exportExecutivePdfReport } from '../../lib/reportExporter';
import { NumberTicker, MotionCard } from '../../components/ui';

export function DataAnalyticsViews({
  subTab = 'sales-analytics',
  currentShop,
  user,
  onOpenPresentation,
  onAddToast
}) {
  const [period, setPeriod] = useState('30d');
  const [analytics, setAnalytics] = useState(() => buildLocalSellerAnalytics(currentShop, '30d'));

  useEffect(() => {
    let active = true;
    fetchSellerAnalytics(currentShop, period, user).then((res) => {
      if (active) setAnalytics(res);
    });
    const unsub = crossZoneSync.subscribe(() => {
      setAnalytics(buildLocalSellerAnalytics(currentShop, period));
    });
    return () => {
      active = false;
      unsub();
    };
  }, [currentShop?.id, period]);

  const periodLabel = PERIOD_PRESETS.find((p) => p.id === period)?.label || '30 ngày qua';

  const handleExportCsv = () => {
    exportToCsv(
      `aura-seller-bi-${currentShop?.slug || 'shop'}-${period}.csv`,
      ['SKU', 'Tên sản phẩm', 'Đã bán', 'GMV (VND)', 'Tỷ lệ thử AR', 'Tồn khả dụng CAS', 'Hạn lô FEFO', 'Trạng thái'],
      analytics.topSkus.map((s) => [
        s.sku, s.name, s.sold, s.gmv, s.arTryRate, s.onHand - s.reserved, s.expDate, s.fefoRisk
      ])
    );
    onAddToast?.({ type: 'success', message: `Đã xuất báo cáo BI & SKU (${periodLabel}) sang CSV.` });
  };

  const handleExportPdf = () => {
    const ok = exportExecutivePdfReport({
      title: `Phân Tích Bán Hàng & AR VTO — ${currentShop?.name}`,
      subtitle: 'Hiệu suất chuyển đổi Gương AR 60 FPS, cơ cấu ngành hàng & kiểm soát tồn kho FEFO',
      periodLabel,
      scopeLabel: currentShop?.name || 'Gian hàng',
      kpis: [
        { label: 'Tổng GMV', value: formatCurrency(analytics.kpis.gmv), delta: analytics.kpis.gmvDelta },
        { label: 'Lượt thử Gương AR', value: `${analytics.kpis.arTryCount.toLocaleString('vi-VN')} lượt`, delta: '478 điểm 3D' },
        { label: 'Chốt đơn sau AR', value: `${analytics.kpis.arConversionRate}%`, delta: 'Gấp 3.2x thường' },
        { label: 'Giá trị đơn TB (AOV)', value: formatCurrency(analytics.kpis.aov), delta: `${analytics.kpis.totalOrders} đơn` }
      ],
      tables: [
        {
          title: 'Phễu Chuyển Đổi Khách Hàng (AR Funnel)',
          headers: ['Giai đoạn', 'Số lượng', 'Tỷ lệ chuyển đổi'],
          rows: analytics.funnel.map((f) => [f.stage, f.count.toLocaleString('vi-VN'), f.rate])
        },
        {
          title: 'Top 5 SKU Dẫn Dắt Doanh Thu & Tồn Kho FEFO',
          headers: ['SKU', 'Sản phẩm', 'Đã bán', 'GMV', 'Thử AR', 'Tồn CAS', 'Hạn FEFO'],
          rows: analytics.topSkus.map((s) => [
            s.sku, s.name, s.sold, formatCurrency(s.gmv), s.arTryRate, s.onHand - s.reserved, s.expDate
          ])
        }
      ]
    });
    if (!ok) onAddToast?.({ type: 'warning', message: 'Vui lòng cho phép mở cửa sổ in để lưu PDF.' });
  };

  // =========================================================================
  // SUBTAB 1: data/sales-analytics (PHÂN TÍCH BÁN HÀNG & BI)
  // =========================================================================
  if (subTab === 'sales-analytics') {
    return (
      <div className="space-y-6">
        {/* Header & Controls */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart2 className="text-rose-600" size={22} />
              Phân Tích Bán Hàng BI &amp; Chuyển Đổi Gương AR — {currentShop?.brand}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Dữ liệu động theo từng gian hàng: hành vi thử màu AR 60 FPS, xu hướng GMV, biên lợi nhuận ngành hàng và cảnh báo tồn kho FEFO.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-0.5">
              <Filter size={13} className="text-slate-400 mx-1.5" />
              {PERIOD_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                    period === p.id ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => onOpenPresentation?.({ period, analytics })}
              className="px-3 py-2 rounded-xl text-xs font-extrabold text-white bg-slate-900 hover:bg-slate-800 flex items-center gap-1.5 transition"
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
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MotionCard hoverScale={1.02} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold">Doanh thu tổng (GMV)</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              <NumberTicker value={analytics.kpis.gmv} suffix="₫" />
            </div>
            <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
              ↑ {analytics.kpis.gmvDelta} ({periodLabel})
            </span>
          </MotionCard>

          <MotionCard hoverScale={1.02} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold">Lượt thử màu trên Gương AR</span>
            <div className="text-2xl font-extrabold text-pink-600 mt-1">
              <NumberTicker value={analytics.kpis.arTryCount} suffix=" lượt" />
            </div>
            <span className="text-[11px] text-pink-600 font-bold mt-1 block">MediaPipe 478 điểm 3D (60 FPS)</span>
          </MotionCard>

          <MotionCard hoverScale={1.02} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold">Tỷ lệ chốt đơn sau thử AR</span>
            <div className="text-2xl font-extrabold text-purple-600 mt-1">{analytics.kpis.arConversionRate}%</div>
            <span className="text-[11px] text-purple-600 font-bold mt-1 block">Cao gấp 3.2 lần sản phẩm thường</span>
          </MotionCard>

          <MotionCard hoverScale={1.02} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-semibold">Giá trị đơn trung bình (AOV)</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              <NumberTicker value={analytics.kpis.aov} suffix="₫" />
            </div>
            <span className="text-[11px] text-emerald-600 font-bold mt-1 block">
              Tổng {analytics.kpis.totalOrders} đơn • Thực nhận 90%
            </span>
          </MotionCard>
        </div>

        {/* Charts Row 1: Revenue & Orders ComposedChart + AR Conversion Funnel */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp size={16} className="text-rose-600" />
                  Biểu Đồ Doanh Thu &amp; Sản Lượng Đơn ({periodLabel})
                </h3>
                <p className="text-xs text-slate-500">Đối chiếu GMV (90% Shop + 10% Phí sàn) theo từng mốc thời gian</p>
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={analytics.timeSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="biGmvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E56B85" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#E56B85" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : `${v}`)}
                  />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val, name) => [
                      name === 'Số đơn' ? `${val} đơn` : formatCurrency(val),
                      name
                    ]}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="gmv" name="Tổng GMV" stroke="#E56B85" strokeWidth={2.5} fill="url(#biGmvGrad)" />
                  <Bar yAxisId="right" dataKey="orders" name="Số đơn" fill="#0F172A" radius={[6, 6, 0, 0]} barSize={16} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AR Conversion Funnel */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles size={16} className="text-pink-600" />
                Phễu Chuyển Đổi Gương AR VTO
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">Hành trình từ lượt xem tới chốt đơn thanh toán</p>
              <div className="space-y-3">
                {analytics.funnel.map((step, idx) => {
                  const maxVal = analytics.funnel[0]?.count || 1;
                  const widthPct = Math.max(18, Math.round((step.count / maxVal) * 100));
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{idx + 1}. {step.stage}</span>
                        <span className="font-extrabold text-slate-900">
                          {step.count.toLocaleString('vi-VN')} <span className="text-[10px] text-rose-600">({step.rate})</span>
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${widthPct}%`, backgroundColor: step.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 p-3 rounded-xl bg-pink-50 border border-pink-100 text-[11px] text-pink-800">
              <strong>Insight AI:</strong> Khách hàng sử dụng Gương thử màu AR có giá trị giỏ hàng cao hơn <strong>+28%</strong> và tỷ lệ hoàn đơn thấp hơn <strong>65%</strong>.
            </div>
          </div>
        </div>

        {/* Charts Row 2: Category BarChart + Top 5 SKU & FEFO Table */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-1">Doanh Thu Theo Phân Loại Mỹ Phẩm</h3>
            <p className="text-xs text-slate-500 mb-4">Tỷ trọng GMV &amp; biên lợi nhuận ước tính</p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.categories} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val) => [formatCurrency(val), 'Doanh thu']} />
                  <Bar dataKey="revenue" radius={[0, 8, 8, 0]} barSize={20}>
                    {analytics.categories.map((c, idx) => (
                      <Cell key={idx} fill={c.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package size={16} className="text-rose-600" />
                  Top 5 SKU Dẫn Dắt &amp; Cảnh Báo Kho CAS / Lô FEFO
                </h3>
                <p className="text-xs text-slate-500">Theo dõi đồng thời tốc độ bán, tỷ lệ thử AR và tồn kho khả dụng</p>
              </div>
            </div>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-2.5">SKU &amp; Sản phẩm</th>
                    <th className="p-2.5 text-right">Đã bán</th>
                    <th className="p-2.5 text-right">GMV</th>
                    <th className="p-2.5 text-center">Thử AR</th>
                    <th className="p-2.5 text-right">Tồn CAS</th>
                    <th className="p-2.5 text-right">Hạn FEFO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.topSkus.map((sku) => {
                    const available = sku.onHand - sku.reserved;
                    const badgeStyle =
                      sku.fefoRisk === 'NEAR_EXPIRY'
                        ? 'bg-amber-100 text-amber-800'
                        : sku.fefoRisk === 'LOW_STOCK'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700';
                    return (
                      <tr key={sku.sku} className="hover:bg-slate-50/80">
                        <td className="p-2.5">
                          <div className="font-bold text-slate-900 line-clamp-1">{sku.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">{sku.sku}</div>
                        </td>
                        <td className="p-2.5 text-right font-bold text-slate-700">{sku.sold}</td>
                        <td className="p-2.5 text-right font-extrabold text-slate-900">{formatCurrency(sku.gmv)}</td>
                        <td className="p-2.5 text-center font-bold text-pink-600">{sku.arTryRate}</td>
                        <td className="p-2.5 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeStyle}`}>
                            {available} sp
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-mono text-[11px] text-slate-600">{sku.expDate}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUBTAB 2: data/operation-performance (HIỆU QUẢ HOẠT ĐỘNG & SAO QUẢ TẠ)
  // =========================================================================
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="text-emerald-600" size={24} />
            Hiệu Quả Vận Hành &amp; Điểm Phạt Sao Quả Tạ — {currentShop?.brand}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Bảng chỉ số chất lượng dịch vụ chuẩn Aura Official Mall: SLA giao hàng, tồn kho nguyên tử CAS và tuân thủ INCI/CBMP.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-full border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck size={14} /> 0 / 15 Điểm Sao Quả Tạ (Hạng Xuất Sắc)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Radar Chart 6 Operational Axes */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Biểu Đồ Radar Sức Khỏe Gian Hàng (6 Trục)</h3>
          <p className="text-xs text-slate-500 mb-3">So sánh hiệu suất thực tế của Shop với Chuẩn Aura Official Mall</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={analytics.healthRadar}>
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10.5, fill: '#334155', fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94A3B8' }} />
                <Radar name={currentShop?.brand || 'Shop'} dataKey="score" stroke="#E56B85" fill="#E56B85" fillOpacity={0.35} />
                <Radar name="Chuẩn Mall" dataKey="benchmark" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.12} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4 SLA Metric Cards + Penalty Progress */}
        <div className="lg:col-span-3 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { title: 'Tỷ lệ đơn giao trễ hạn (SLA)', value: '0.2%', target: '< 1.5%', status: 'TỐT', note: '100% đơn Express 2H đạt chuẩn' },
              { title: 'Tỷ lệ hủy đơn do hết hàng', value: '0.0%', target: '< 1.0%', status: 'XUẤT SẮC (CAS)', note: 'Khóa kho nguyên tử không bán âm' },
              { title: 'Tỷ lệ phản hồi tin nhắn', value: '98.5%', target: '> 90%', status: 'TỐT', note: 'Thời gian phản hồi TB: 3 phút' },
              { title: 'Vi phạm kiểm duyệt CBMP / INCI', value: '0 vi phạm', target: '0 vi phạm', status: 'CHUẨN MALL', note: `Giấy phép: ${currentShop?.cbmpLicense}` }
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">{item.title}</h4>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {item.status}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-slate-900">{item.value}</div>
                <div className="text-[11px] text-slate-500">{item.note}</div>
                <div className="text-[10px] text-slate-400">Mục tiêu sàn: {item.target}</div>
              </div>
            ))}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-emerald-600" />
                Thang Điểm Phạt Sao Quả Tạ Quý IV / 2026
              </span>
              <span className="font-extrabold text-emerald-600">An toàn tuyệt đối (0 / 15 điểm)</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
              <div className="w-1/5 bg-emerald-500/30 border-r border-white" title="0-3 điểm: An toàn" />
              <div className="w-1/5 bg-amber-400/20 border-r border-white" title="3-6 điểm: Cảnh báo" />
              <div className="w-1/5 bg-orange-500/20 border-r border-white" title="6-9 điểm: Giảm hiển thị" />
              <div className="w-2/5 bg-rose-500/20" title="> 9 điểm: Tạm ngưng Mall" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>0đ (Chuẩn Mall)</span>
              <span>3đ (Nhắc nhở)</span>
              <span>6đ (Hạn chế Flash Sale)</span>
              <span>12đ+ (Khóa gian hàng)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
