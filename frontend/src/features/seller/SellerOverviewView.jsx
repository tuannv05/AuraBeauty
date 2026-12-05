import React, { useState, useEffect } from 'react';
import {
  TrendingUp, DollarSign, ShoppingBag, Sparkles, Clock, AlertTriangle,
  Package, MessageSquare, RotateCcw, RefreshCw, Download, Presentation,
  FileText, ArrowRight, ShieldCheck, Megaphone, CheckCircle2, Filter
} from 'lucide-react';
import {
  ResponsiveContainer, ComposedChart, Area, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, PieChart, Pie, Cell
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

const CustomComposedTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1">
      <div className="font-bold text-rose-300 border-b border-slate-700 pb-1 mb-1">Mốc: {label}</div>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4">
          <span className="text-slate-300">{entry.name}:</span>
          <strong className="font-extrabold">
            {entry.dataKey === 'orders' ? `${entry.value} đơn` : formatCurrency(entry.value)}
          </strong>
        </div>
      ))}
    </div>
  );
};

export function SellerOverviewView({
  currentShop,
  user,
  onNavigateRoute,
  onOpenPresentation,
  onAddToast
}) {
  const [period, setPeriod] = useState('30d');
  const [analytics, setAnalytics] = useState(() => buildLocalSellerAnalytics(currentShop, '30d'));
  const [status, setStatus] = useState('data'); // 'loading' | 'empty' | 'error' | 'data'
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [broadcasts, setBroadcasts] = useState(() => crossZoneSync.getBroadcasts());

  const loadData = async (targetPeriod = period, showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    try {
      const data = await fetchSellerAnalytics(currentShop, targetPeriod, user);
      setAnalytics(data);
      setBroadcasts(crossZoneSync.getBroadcasts());
      setStatus(data ? 'data' : 'empty');
    } catch {
      setStatus('error');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(period, false);
    const unsub = crossZoneSync.subscribe(() => {
      setAnalytics(buildLocalSellerAnalytics(currentShop, period));
      setBroadcasts(crossZoneSync.getBroadcasts());
    });
    return unsub;
  }, [currentShop?.id, period]);

  const periodLabel = PERIOD_PRESETS.find((p) => p.id === period)?.label || '30 ngày qua';

  const handleExportCsv = () => {
    exportToCsv(
      `aura-seller-overview-${currentShop?.slug || 'shop'}-${period}.csv`,
      ['Mốc thời gian', 'Tổng GMV (VND)', 'Thực nhận Shop 90% (VND)', 'Hoa hồng Sàn 10% (VND)', 'Số đơn hàng'],
      analytics.timeSeries.map((r) => [r.label, r.gmv, r.sellerPayout, r.platformFee, r.orders])
    );
    onAddToast?.({ type: 'success', message: `Đã tải báo cáo CSV kỳ "${periodLabel}" cho ${currentShop?.name}.` });
  };

  const handleExportPdf = () => {
    const ok = exportExecutivePdfReport({
      title: `Báo Cáo Điều Hành Gian Hàng — ${currentShop?.name || 'Aura Shop'}`,
      subtitle: 'Tổng hợp Doanh thu, Dòng tiền Sổ cái kép 90/10, Phễu Gương AR 60 FPS & Tồn kho FEFO',
      periodLabel,
      scopeLabel: currentShop?.name || 'Gian hàng',
      kpis: [
        { label: 'Tổng GMV', value: formatCurrency(analytics.kpis.gmv), delta: analytics.kpis.gmvDelta },
        { label: 'Thực nhận Shop (90%)', value: formatCurrency(analytics.kpis.sellerNet), delta: 'Đã trừ 10% phí sàn' },
        { label: 'Tổng đơn hàng', value: `${analytics.kpis.totalOrders} đơn`, delta: `AOV: ${formatCurrency(analytics.kpis.aov)}` },
        { label: 'Thử màu AR 60 FPS', value: `${analytics.kpis.arTryCount.toLocaleString('vi-VN')} lượt`, delta: `Chốt đơn AR: ${analytics.kpis.arConversionRate}%` }
      ],
      tables: [
        {
          title: 'Chuỗi Doanh Thu & Đối Soát 90/10',
          headers: ['Mốc', 'Tổng GMV', 'Thực nhận Shop (90%)', 'Phí sàn (10%)', 'Số đơn'],
          rows: analytics.timeSeries.map((r) => [
            r.label,
            formatCurrency(r.gmv),
            formatCurrency(r.sellerPayout),
            formatCurrency(r.platformFee),
            r.orders
          ])
        },
        {
          title: 'Top 5 SKU Dẫn Dắt & Cảnh Báo Kho FEFO',
          headers: ['SKU', 'Sản phẩm', 'Đã bán', 'GMV', 'Tỷ lệ thử AR', 'Tồn khả dụng', 'Hạn lô FEFO'],
          rows: analytics.topSkus.map((s) => [
            s.sku,
            s.name,
            s.sold,
            formatCurrency(s.gmv),
            s.arTryRate,
            s.onHand - s.reserved,
            s.expDate
          ])
        }
      ],
      notes: [
        'Bất biến Sổ cái kép: 100% GMV = 10% Hoa hồng sàn + 90% Công nợ thực nhận của gian hàng.',
        'Cảnh báo kho CAS/FEFO cập nhật tự động theo lô hàng có hạn sử dụng gần nhất.'
      ]
    });
    if (!ok) {
      onAddToast?.({ type: 'warning', message: 'Trình duyệt đang chặn cửa sổ in. Vui lòng cho phép popup để xuất PDF.' });
    }
  };

  if (status === 'loading') {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-16 bg-white rounded-2xl border border-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
        <div className="h-80 bg-white rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
        <AlertTriangle className="mx-auto text-rose-600" size={36} />
        <h3 className="text-base font-bold text-rose-900">Không thể tải Bàn Điều Hành Gian Hàng</h3>
        <p className="text-xs text-rose-700">Kết nối thống kê tạm gián đoạn. Dữ liệu đơn hàng và ví Shop vẫn an toàn.</p>
        <button
          onClick={() => loadData(period, true)}
          className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition"
        >
          Thử lại ngay
        </button>
      </div>
    );
  }

  const latestBroadcast = broadcasts?.[0];
  const todoItems = [
    {
      title: 'Đơn chờ xác nhận (SLA < 4h)',
      count: analytics.todoQueue.pendingOrders,
      desc: 'Xác nhận và in mã vận đơn AWB đúng hạn để giữ 0 Sao Quả Tạ.',
      route: 'orders/all',
      icon: Clock,
      tone: 'bg-amber-50 border-amber-200 text-amber-800',
      badge: 'bg-amber-600 text-white'
    },
    {
      title: 'Yêu cầu Trả hàng / Hoàn tiền',
      count: analytics.todoQueue.returnRequests,
      desc: 'Phản hồi bằng chứng đóng gói trước khi chuyển bộ phận Xử lý Khiếu nại Sàn.',
      route: 'orders/return-refund',
      icon: RotateCcw,
      tone: 'bg-rose-50 border-rose-200 text-rose-800',
      badge: 'bg-rose-600 text-white'
    },
    {
      title: 'Cảnh báo Kho CAS & Lô FEFO',
      count: analytics.todoQueue.lowStockCount + analytics.todoQueue.nearExpiryCount,
      desc: `${analytics.todoQueue.lowStockCount} SKU tồn < 15 • ${analytics.todoQueue.nearExpiryCount} lô cận hạn sử dụng.`,
      route: 'products/all',
      icon: Package,
      tone: 'bg-purple-50 border-purple-200 text-purple-800',
      badge: 'bg-purple-600 text-white'
    },
    {
      title: 'Tin nhắn Khách hàng & Tư vấn da',
      count: analytics.todoQueue.unreadChats,
      desc: 'Duy trì tỷ lệ phản hồi > 95% với gợi ý từ AI Copilot.',
      route: 'cs/chat',
      icon: MessageSquare,
      tone: 'bg-sky-50 border-sky-200 text-sky-800',
      badge: 'bg-sky-600 text-white'
    }
  ];

  return (
    <div className="space-y-6">
      {/* 1. EXECUTIVE CONTROL HEADER */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Bàn Điều Hành Kinh Doanh — {currentShop?.name}
            </h1>
            {currentShop?.isMall && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                OFFICIAL MALL
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                analytics.source === 'LIVE_API'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              ● {analytics.source === 'LIVE_API' ? 'Live API (:8080)' : 'Local Sync'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            CBMP: <strong className="text-slate-700">{currentShop?.cbmpLicense}</strong> • Đối soát Sổ cái kép 90% Thực nhận / 10% Hoa hồng sàn
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Filter Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-0.5">
            <Filter size={13} className="text-slate-400 mx-1.5" />
            {PERIOD_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  period === p.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => onOpenPresentation?.({ period, analytics })}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 shadow-sm flex items-center gap-1.5 transition"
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
            onClick={() => loadData(period, true)}
            disabled={isRefreshing}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
            title="Làm mới dữ liệu"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin text-rose-600' : ''} />
          </button>
        </div>
      </div>

      {/* 2. LATEST ADMIN BROADCAST BANNER */}
      {latestBroadcast && (
        <div className="bg-gradient-to-r from-rose-50 via-white to-amber-50 border border-rose-200/80 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Megaphone size={16} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600">
                  Thông báo từ Ban Điều Hành Sàn • {latestBroadcast.createdAt}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">{latestBroadcast.title}</div>
              <div className="text-[11px] text-slate-600 truncate">{latestBroadcast.message}</div>
            </div>
          </div>
          <button
            onClick={() => onNavigateRoute?.('marketing/shopee-campaigns')}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition"
          >
            Xem chiến dịch →
          </button>
        </div>
      )}

      {/* 3. 6 EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Tổng Doanh Thu (GMV)</span>
            <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              ↑ {analytics.kpis.gmvDelta}
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            <NumberTicker value={analytics.kpis.gmv} suffix="₫" />
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Kỳ: {periodLabel} • Đã lọc đơn hủy</div>
        </MotionCard>

        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-emerald-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Thực Nhận Shop (90%)</span>
            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              SỔ CÁI KÉP
            </span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">
            <NumberTicker value={analytics.kpis.sellerNet} suffix="₫" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Phí sàn 10%: <strong>{formatCurrency(analytics.kpis.platformFee)}</strong>
          </div>
        </MotionCard>

        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Tổng Đơn &amp; AOV</span>
            <ShoppingBag size={16} className="text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            <NumberTicker value={analytics.kpis.totalOrders} suffix=" đơn" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Giá trị đơn TB (AOV): <strong className="text-slate-900">{formatCurrency(analytics.kpis.aov)}</strong>
          </div>
        </MotionCard>

        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-pink-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Gương Thử Màu AR 60 FPS</span>
            <Sparkles size={16} className="text-pink-600" />
          </div>
          <div className="text-2xl font-extrabold text-pink-600 mt-2">
            <NumberTicker value={analytics.kpis.arTryCount} suffix=" lượt" />
          </div>
          <div className="text-[11px] text-pink-700 font-semibold mt-1">
            Tỷ lệ chốt đơn sau thử AR: <strong>{analytics.kpis.arConversionRate}%</strong> (x3.2 thường)
          </div>
        </MotionCard>

        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Đang Giữ Ký Quỹ Escrow</span>
            <ShieldCheck size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            <NumberTicker value={analytics.kpis.escrowHolding} suffix="₫" />
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Tự giải ngân khi khách xác nhận Đã Giao</div>
        </MotionCard>

        <MotionCard hoverScale={1.015} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Số Dư Khả Dụng Ví Shop</span>
            <DollarSign size={16} className="text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            <NumberTicker value={analytics.kpis.payableBalance} suffix="₫" />
          </div>
          <button
            onClick={() => onNavigateRoute?.('finance/balance')}
            className="text-[11px] text-rose-600 font-bold hover:underline mt-1 inline-flex items-center gap-1"
          >
            Tạo lệnh rút về ngân hàng <ArrowRight size={11} />
          </button>
        </MotionCard>
      </div>

      {/* 4. TO-DO & SLA ACTION HUB */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-rose-600" />
              Trung Tâm Việc Cần Làm &amp; Điều Phối SLA Hôm Nay
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm trực tiếp vào từng thẻ để xử lý ngay các tác vụ ưu tiên của gian hàng.
            </p>
          </div>
          <button
            onClick={() => onNavigateRoute?.('data/sales-analytics')}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            Xem Phân Tích BI Chi Tiết →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {todoItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                onClick={() => onNavigateRoute?.(item.route)}
                className={`text-left p-4 rounded-xl border transition hover:shadow-md flex flex-col justify-between gap-2 ${item.tone}`}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon size={16} />
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${item.badge}`}>
                    {item.count}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-extrabold">{item.title}</div>
                  <p className="text-[11px] opacity-85 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. CHARTS ROW: COMPOSED TREND + ORDER STATUS DONUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp size={16} className="text-rose-600" />
                Xu Hướng Doanh Thu (GMV) &amp; Sản Lượng Đơn Hàng
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Kỳ: {periodLabel} • Tự động cập nhật khi đổi gian hàng</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-rose-600">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> GMV
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-800" /> Số đơn
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={analytics.timeSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="sellerOverviewGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E56B85" stopOpacity={0.38} />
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
                <Tooltip content={<CustomComposedTooltip />} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="gmv"
                  name="Tổng GMV"
                  stroke="#E56B85"
                  strokeWidth={2.5}
                  fill="url(#sellerOverviewGmv)"
                />
                <Bar yAxisId="right" dataKey="orders" name="Số đơn hàng" fill="#1E293B" radius={[6, 6, 0, 0]} barSize={18} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Order Status Donut */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-sm font-extrabold text-slate-900">Phân Bố Trạng Thái Đơn</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">Tổng hợp theo đơn con (Sub-Orders)</p>
          <div className="h-52 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.orderStatusDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {analytics.orderStatusDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name) => [`${val} đơn`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-900">{analytics.kpis.totalOrders}</span>
              <span className="text-[10px] font-bold text-slate-400">ĐƠN HÀNG</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-auto pt-2">
            {analytics.orderStatusDistribution.map((s) => (
              <div key={s.name} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-600 font-semibold truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                  {s.name}
                </span>
                <strong className="text-slate-900">{s.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
