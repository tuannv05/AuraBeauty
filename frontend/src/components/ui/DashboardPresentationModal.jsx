import React, { useState, useEffect, useCallback } from 'react';
import {
  X, ChevronLeft, ChevronRight, Play, Pause, Maximize2, Minimize2,
  Sun, Moon, Download, FileText, TrendingUp, ShieldCheck, Award,
  Sparkles, Server, Clock, Package
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, ComposedChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  PERIOD_PRESETS,
  formatCurrency,
  buildLocalAdminBiAnalytics,
  buildLocalSellerAnalytics
} from '../../lib/analyticsService';
import { exportToCsv, exportExecutivePdfReport } from '../../lib/reportExporter';

const ADMIN_SLIDES = [
  { id: 'overview', title: 'Tổng Quan Tăng Trưởng & GMV Toàn Sàn', tag: 'SLIDE 01 / 05' },
  { id: 'ledger', title: 'Tài Chính Sổ Cái Kép (10/90) & An Toàn Escrow', tag: 'SLIDE 02 / 05' },
  { id: 'shops', title: 'Cơ Cấu Ngành Hàng & Top Gian Hàng Mall', tag: 'SLIDE 03 / 05' },
  { id: 'ops', title: 'Điều Phối Vận Hành, Tranh Chấp & An Toàn INCI', tag: 'SLIDE 04 / 05' },
  { id: 'tech', title: 'Hiệu Quả Beauty-Tech (AR/AI) & 7 Microservices', tag: 'SLIDE 05 / 05' }
];

const SELLER_SLIDES = [
  { id: 'biz', title: 'Bức Tranh Kinh Doanh & Xu Hướng Doanh Thu', tag: 'SLIDE 01 / 04' },
  { id: 'ar', title: 'Phễu Chuyển Đổi Gương AR 60 FPS & Ngành Hàng', tag: 'SLIDE 02 / 04' },
  { id: 'skus', title: 'Top 5 SKU Dẫn Dắt & Kiểm Soát Kho CAS / FEFO', tag: 'SLIDE 03 / 04' },
  { id: 'health', title: 'Đối Soát 90/10 & Radar Sức Khỏe Vận Hành Mall', tag: 'SLIDE 04 / 04' }
];

export default function DashboardPresentationModal({
  isOpen,
  role = 'ADMIN', // 'ADMIN' | 'SELLER'
  shop = null,
  initialPeriod = '30d',
  onClose,
  onAddToast
}) {
  const slides = role === 'ADMIN' ? ADMIN_SLIDES : SELLER_SLIDES;
  const [slideIdx, setSlideIdx] = useState(0);
  const [period, setPeriod] = useState(initialPeriod);
  const [darkTheme, setDarkTheme] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString('vi-VN'));

  const data = role === 'ADMIN'
    ? buildLocalAdminBiAnalytics(period)
    : buildLocalSellerAnalytics(shop, period);

  const periodLabel = PERIOD_PRESETS.find((p) => p.id === period)?.label || period;

  const nextSlide = useCallback(() => {
    setSlideIdx((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setSlideIdx(0);
    setPeriod(initialPeriod);
  }, [isOpen, initialPeriod]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setInterval(() => setClock(new Date().toLocaleTimeString('vi-VN')), 1000);
    return () => clearInterval(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !autoPlay) return;
    const timer = setInterval(nextSlide, 15000);
    return () => clearInterval(timer);
  }, [isOpen, autoPlay, nextSlide]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === ' ') {
        e.preventDefault();
        setAutoPlay((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'Escape') {
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, nextSlide, prevSlide, toggleFullscreen, onClose]);

  if (!isOpen) return null;

  const currentSlide = slides[slideIdx] || slides[0];
  const bgShell = darkTheme ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#FAF9F8] text-slate-900';
  const cardCls = darkTheme
    ? 'bg-slate-900/90 border border-slate-800 rounded-2xl p-5'
    : 'bg-white border border-[#F3E8EB] rounded-2xl p-5 shadow-sm';
  const subText = darkTheme ? 'text-slate-400' : 'text-slate-500';
  const gridStroke = darkTheme ? '#1E293B' : '#F1F5F9';
  const axisColor = darkTheme ? '#94A3B8' : '#64748B';

  const handleExportCsv = () => {
    if (role === 'ADMIN') {
      exportToCsv(
        `aura-boardroom-admin-${period}.csv`,
        ['Mốc', 'GMV (VND)', 'Hoa hồng 10% (VND)', 'Công nợ Seller 90% (VND)', 'Đơn hàng'],
        data.ledgerWaterfall.map((r) => [r.label, r.gmv, r.commission10, r.seller90, r.orders])
      );
    } else {
      exportToCsv(
        `aura-boardroom-seller-${shop?.slug || 'shop'}-${period}.csv`,
        ['Mốc', 'GMV (VND)', 'Thực nhận 90% (VND)', 'Phí sàn 10% (VND)', 'Đơn hàng'],
        data.timeSeries.map((r) => [r.label, r.gmv, r.sellerPayout, r.platformFee, r.orders])
      );
    }
    onAddToast?.({ type: 'success', message: `Đã tải gói dữ liệu trình chiếu CSV (${periodLabel}).` });
  };

  const handlePrintPdf = () => {
    const ok = exportExecutivePdfReport({
      title: role === 'ADMIN' ? 'Báo Cáo Trình Chiếu Điều Hành Toàn Sàn' : `Báo Cáo Trình Chiếu Kinh Doanh — ${shop?.name}`,
      subtitle: currentSlide.title,
      periodLabel,
      scopeLabel: role === 'ADMIN' ? 'Toàn Sàn Aura Beauty Mall' : (shop?.name || 'Gian hàng'),
      kpis: role === 'ADMIN'
        ? [
            { label: 'Tổng GMV Sàn', value: data.kpis.gmv.formatted, delta: data.kpis.gmv.delta },
            { label: 'Doanh thu Sàn (10%)', value: data.kpis.platformRevenue.formatted },
            { label: 'Công nợ Seller (90%)', value: formatCurrency(data.ledgerIntegrity.seller90) },
            { label: 'Dự phóng 30 ngày', value: formatCurrency(data.forecast30dGmv) }
          ]
        : [
            { label: 'Tổng GMV Shop', value: formatCurrency(data.kpis.gmv), delta: data.kpis.gmvDelta },
            { label: 'Thực nhận (90%)', value: formatCurrency(data.kpis.sellerNet) },
            { label: 'Tổng đơn hàng', value: `${data.kpis.totalOrders} đơn` },
            { label: 'Chốt đơn AR 60 FPS', value: `${data.kpis.arConversionRate}%` }
          ],
      tables: role === 'ADMIN'
        ? [{
            title: 'Top Gian Hàng Official Mall',
            headers: ['Hạng', 'Gian hàng', 'Đơn', 'GMV', 'Hoa hồng 10%', 'Đánh giá'],
            rows: data.topSellers.map((s) => [s.rank, s.name, s.orders, formatCurrency(s.gmv), formatCurrency(s.commissionPaid), `★ ${s.rating}`])
          }]
        : [{
            title: 'Top 5 SKU & Tồn Kho FEFO',
            headers: ['SKU', 'Sản phẩm', 'Đã bán', 'GMV', 'Thử AR', 'Hạn FEFO'],
            rows: data.topSkus.map((s) => [s.sku, s.name, s.sold, formatCurrency(s.gmv), s.arTryRate, s.expDate])
          }]
    });
    if (!ok) onAddToast?.({ type: 'warning', message: 'Vui lòng cho phép popup trình duyệt để in/lưu PDF.' });
  };

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col ${bgShell} overflow-hidden`}>
      {/* TOP PRESENTATION TOOLBAR */}
      <header className={`px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${darkTheme ? 'border-slate-800 bg-slate-950/90' : 'border-slate-200 bg-white/95'}`}>
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-black tracking-widest bg-gradient-to-r from-rose-600 to-pink-600 text-white">
            AURA™ BOARDROOM
          </span>
          <div>
            <div className="text-sm font-extrabold flex items-center gap-2">
              <span>{role === 'ADMIN' ? 'Trình Chiếu Điều Hành Toàn Sàn' : `Báo Cáo Gian Hàng: ${shop?.name}`}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-400">
                {currentSlide.tag}
              </span>
            </div>
            <div className={`text-xs ${subText}`}>{currentSlide.title}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live Clock */}
          <span className={`hidden xl:inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg ${darkTheme ? 'bg-slate-900 text-emerald-400' : 'bg-slate-100 text-emerald-700'}`}>
            <Clock size={12} /> {clock}
          </span>

          {/* Period Switcher */}
          <div className={`flex items-center p-1 rounded-xl gap-0.5 ${darkTheme ? 'bg-slate-900' : 'bg-slate-100'}`}>
            {PERIOD_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  period === p.id
                    ? 'bg-rose-600 text-white'
                    : darkTheme
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setAutoPlay((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
              autoPlay
                ? 'bg-emerald-600 text-white border-emerald-500'
                : darkTheme
                ? 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Phím Space: Tự động chạy slide (15s)"
          >
            {autoPlay ? <Pause size={13} /> : <Play size={13} />}
            <span>{autoPlay ? 'Tạm dừng' : 'Auto 15s'}</span>
          </button>

          <button
            onClick={() => setDarkTheme((v) => !v)}
            className={`p-2 rounded-xl border ${darkTheme ? 'bg-slate-900 border-slate-700 text-amber-300' : 'bg-white border-slate-200 text-slate-700'}`}
            title="Đổi giao diện Dark Command / Light Luxury"
          >
            {darkTheme ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            onClick={handleExportCsv}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border ${darkTheme ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
          >
            <Download size={13} /> CSV
          </button>

          <button
            onClick={handlePrintPdf}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border ${darkTheme ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
          >
            <FileText size={13} /> PDF
          </button>

          <button
            onClick={toggleFullscreen}
            className={`p-2 rounded-xl border ${darkTheme ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-700'}`}
            title="Phím F: Toàn màn hình"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          <button
            onClick={() => {
              if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
              onClose?.();
            }}
            className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition"
            title="Phím Esc: Thoát trình chiếu"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      {/* MAIN 16:9 SLIDE CANVAS */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 max-w-[1600px] w-full mx-auto flex flex-col justify-center">
        {/* ================= ADMIN DECK ================= */}
        {role === 'ADMIN' && slideIdx === 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Tổng GMV Giao Dịch</div>
                <div className="text-3xl font-black mt-2 text-amber-400">{data.kpis.gmv.formatted}</div>
                <div className="text-xs text-emerald-400 font-bold mt-1">↑ {data.kpis.gmv.delta} ({periodLabel})</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Doanh Thu Sàn (10%)</div>
                <div className="text-3xl font-black mt-2 text-rose-500">{data.kpis.platformRevenue.formatted}</div>
                <div className="text-xs text-emerald-400 font-bold mt-1">Sổ cái kép tự động</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Đơn Hàng Toàn Sàn</div>
                <div className="text-3xl font-black mt-2">{data.totalOrderCount} đơn</div>
                <div className={`text-xs mt-1 ${subText}`}>AOV: {data.kpis.aov.formatted}</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Dự Phóng 30 Ngày Tới</div>
                <div className="text-3xl font-black mt-2 text-emerald-400">{formatCurrency(data.forecast30dGmv)}</div>
                <div className="text-xs text-emerald-400 font-bold mt-1">↑ +18.0% dự kiến</div>
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3 flex items-center gap-2">
                <TrendingUp size={18} className="text-rose-500" />
                Xu Hướng GMV &amp; Hoa Hồng Sàn 10% ({periodLabel})
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.timeSeries}>
                    <defs>
                      <linearGradient id="presGmv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C5A059" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#C5A059" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="presRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E56B85" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#E56B85" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="label" stroke={axisColor} fontSize={12} />
                    <YAxis stroke={axisColor} fontSize={12} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <Tooltip formatter={(val, name) => [formatCurrency(val), name]} />
                    <Area type="monotone" dataKey="gmv" name="Tổng GMV" stroke="#C5A059" strokeWidth={3} fill="url(#presGmv)" />
                    <Area type="monotone" dataKey="platformRevenue" name="10% Phí Sàn" stroke="#E56B85" strokeWidth={3} fill="url(#presRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {role === 'ADMIN' && slideIdx === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={cardCls}>
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck size={16} /> BẤT BIẾN SỔ CÁI KÉP
                </div>
                <div className="text-2xl font-black mt-2 text-emerald-400">Debit = Credit (Lệch 0₫)</div>
                <div className={`text-xs mt-1 ${subText}`}>Tổng khối lượng hạch toán: {formatCurrency(data.ledgerIntegrity.totalDebit)}</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold ${subText}`}>PHÂN BỔ 10% SÀN / 90% SELLER</div>
                <div className="text-2xl font-black mt-2">{formatCurrency(data.ledgerIntegrity.commission10)} / {formatCurrency(data.ledgerIntegrity.seller90)}</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold ${subText}`}>ĐANG GIỮ KÝ QUỸ ESCROW</div>
                <div className="text-2xl font-black mt-2 text-amber-400">{formatCurrency(data.ledgerIntegrity.escrowHolding)}</div>
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3">Biểu Đồ Phân Tầng Dòng Tiền 90% Seller vs 10% Phí Sàn</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.ledgerWaterfall}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="label" stroke={axisColor} fontSize={12} />
                    <YAxis stroke={axisColor} fontSize={12} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <Tooltip formatter={(val, name) => [formatCurrency(val), name]} />
                    <Bar dataKey="seller90" stackId="a" name="Công nợ Seller (90%)" fill="#38BDF8" />
                    <Bar dataKey="commission10" stackId="a" name="Hoa hồng Sàn (10%)" fill="#E56B85" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {role === 'ADMIN' && slideIdx === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-4">Thị Phần Ngành Hàng Mỹ Phẩm</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryBreakdown} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                    <XAxis type="number" stroke={axisColor} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <YAxis type="category" dataKey="name" stroke={axisColor} width={130} fontSize={11} />
                    <Tooltip formatter={(val) => [formatCurrency(val), 'Doanh thu']} />
                    <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                      {data.categoryBreakdown.map((c, i) => (
                        <Cell key={i} fill={c.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-4 flex items-center gap-2">
                <Award size={18} className="text-amber-400" />
                Top 5 Gian Hàng Official Mall Dẫn Đầu
              </h3>
              <div className="space-y-3">
                {data.topSellers.map((s) => (
                  <div key={s.name} className={`p-3.5 rounded-xl flex items-center justify-between ${darkTheme ? 'bg-slate-800/70' : 'bg-slate-50'}`}>
                    <div>
                      <div className="font-extrabold text-sm">#{s.rank} {s.name}</div>
                      <div className={`text-xs ${subText}`}>{s.orders} đơn • ★ {s.rating} • Thị phần {s.marketShare}%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-black text-amber-400">{formatCurrency(s.gmv)}</div>
                      <div className="text-xs font-bold text-rose-400">10% Sàn: {formatCurrency(s.commissionPaid)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {role === 'ADMIN' && slideIdx === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3">Phân Bố Trạng Thái Đơn Hàng Toàn Sàn</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.orderStatusDistribution} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={105} paddingAngle={3}>
                      {data.orderStatusDistribution.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val, name) => [`${val} đơn`, name]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className={cardCls + ' flex flex-col justify-between'}>
              <h3 className="text-base font-extrabold mb-3">Radar Hàng Đợi Điều Phối Khẩn (SLA &lt; 24h)</h3>
              <div className="grid grid-cols-2 gap-4 my-auto">
                <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30">
                  <div className="text-xs font-bold text-rose-400">Tranh chấp Escrow</div>
                  <div className="text-3xl font-black mt-1">{data.triageCounts.disputes}</div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                  <div className="text-xs font-bold text-emerald-400">Lệnh rút tiền Shop</div>
                  <div className="text-3xl font-black mt-1">{data.triageCounts.payouts}</div>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/30">
                  <div className="text-xs font-bold text-amber-400">Cảnh báo Độc chất INCI</div>
                  <div className="text-3xl font-black mt-1">{data.triageCounts.inciSafety}</div>
                </div>
                <div className="p-4 rounded-xl bg-pink-500/15 border border-pink-500/30">
                  <div className="text-xs font-bold text-pink-400">Hồ sơ Official Mall</div>
                  <div className="text-3xl font-black mt-1">{data.triageCounts.merchants}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {role === 'ADMIN' && slideIdx === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3 flex items-center gap-2">
                <Sparkles size={18} className="text-rose-500" />
                Tác Động Công Nghệ Beauty-Tech (AR VTO &amp; AI GraphRAG)
              </h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.beautyTechImpact}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="segment" stroke={axisColor} fontSize={11} />
                    <YAxis yAxisId="left" stroke={axisColor} unit="%" />
                    <YAxis yAxisId="right" orientation="right" stroke={axisColor} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip />
                    <Bar yAxisId="left" dataKey="conversion" name="Tỷ lệ chuyển đổi (%)" fill="#E56B85" radius={[8, 8, 0, 0]} barSize={40} />
                    <Line yAxisId="right" type="monotone" dataKey="aov" name="AOV (VND)" stroke="#C5A059" strokeWidth={3} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3 flex items-center gap-2">
                <Server size={18} className="text-emerald-400" />
                Sức Khỏe Hạ Tầng 7 Microservices Quarkus Mutiny
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.apmServices.map((svc) => (
                  <div key={svc.id} className={`p-3 rounded-xl flex items-center justify-between ${darkTheme ? 'bg-slate-800/80' : 'bg-slate-50'}`}>
                    <div>
                      <div className="font-bold text-xs">{svc.name}</div>
                      <div className={`text-[10px] ${subText}`}>:{svc.port} • Latency {svc.latency}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold">UP {svc.uptime}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= SELLER DECK ================= */}
        {role === 'SELLER' && slideIdx === 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Tổng GMV Gian Hàng</div>
                <div className="text-3xl font-black mt-2 text-rose-500">{formatCurrency(data.kpis.gmv)}</div>
                <div className="text-xs text-emerald-400 font-bold mt-1">↑ {data.kpis.gmvDelta} ({periodLabel})</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Thực Nhận Shop (90%)</div>
                <div className="text-3xl font-black mt-2 text-emerald-400">{formatCurrency(data.kpis.sellerNet)}</div>
                <div className={`text-xs mt-1 ${subText}`}>Phí sàn 10%: {formatCurrency(data.kpis.platformFee)}</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Tổng Đơn &amp; AOV</div>
                <div className="text-3xl font-black mt-2">{data.kpis.totalOrders} đơn</div>
                <div className={`text-xs mt-1 ${subText}`}>AOV: {formatCurrency(data.kpis.aov)}</div>
              </div>
              <div className={cardCls}>
                <div className={`text-xs font-bold uppercase ${subText}`}>Thử Màu AR 60 FPS</div>
                <div className="text-3xl font-black mt-2 text-pink-400">{data.kpis.arTryCount.toLocaleString('vi-VN')}</div>
                <div className="text-xs text-pink-400 font-bold mt-1">Chốt đơn AR: {data.kpis.arConversionRate}%</div>
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3">Xu Hướng Doanh Thu &amp; Đơn Hàng ({periodLabel})</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="label" stroke={axisColor} fontSize={12} />
                    <YAxis yAxisId="left" stroke={axisColor} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <YAxis yAxisId="right" orientation="right" stroke={axisColor} />
                    <Tooltip />
                    <Area yAxisId="left" type="monotone" dataKey="gmv" name="Tổng GMV" stroke="#E56B85" strokeWidth={3} fill="#E56B85" fillOpacity={0.22} />
                    <Bar yAxisId="right" dataKey="orders" name="Số đơn" fill="#38BDF8" radius={[6, 6, 0, 0]} barSize={22} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {role === 'SELLER' && slideIdx === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-4 flex items-center gap-2">
                <Sparkles size={18} className="text-pink-500" />
                Phễu Chuyển Đổi Gương Thử Màu AR 60 FPS
              </h3>
              <div className="space-y-4">
                {data.funnel.map((f, idx) => {
                  const pct = Math.max(20, Math.round((f.count / Math.max(1, data.funnel[0].count)) * 100));
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-sm font-bold">
                        <span>{idx + 1}. {f.stage}</span>
                        <span>{f.count.toLocaleString('vi-VN')} ({f.rate})</span>
                      </div>
                      <div className={`w-full h-4 rounded-full overflow-hidden ${darkTheme ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: f.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-4">Cơ Cấu Doanh Thu Theo Ngành Hàng</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categories} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                    <XAxis type="number" stroke={axisColor} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <YAxis type="category" dataKey="name" stroke={axisColor} width={120} fontSize={12} />
                    <Tooltip formatter={(val) => [formatCurrency(val), 'Doanh thu']} />
                    <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                      {data.categories.map((c, idx) => (
                        <Cell key={idx} fill={c.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {role === 'SELLER' && slideIdx === 2 && (
          <div className={cardCls}>
            <h3 className="text-base font-extrabold mb-4 flex items-center gap-2">
              <Package size={18} className="text-rose-500" />
              Top 5 SKU Dẫn Dắt Doanh Thu &amp; Trạng Thái Kho CAS / FEFO
            </h3>
            <div className="space-y-3">
              {data.topSkus.map((sku, idx) => (
                <div key={sku.sku} className={`p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 ${darkTheme ? 'bg-slate-800/70' : 'bg-slate-50'}`}>
                  <div>
                    <div className="font-extrabold text-sm">#{idx + 1} {sku.name}</div>
                    <div className={`text-xs font-mono ${subText}`}>{sku.sku} • Hạn lô FEFO: {sku.expDate}</div>
                  </div>
                  <div className="flex items-center gap-6 text-right">
                    <div>
                      <div className={`text-[10px] ${subText}`}>ĐÃ BÁN</div>
                      <div className="font-extrabold text-sm">{sku.sold} sp</div>
                    </div>
                    <div>
                      <div className={`text-[10px] ${subText}`}>THỬ AR</div>
                      <div className="font-extrabold text-sm text-pink-400">{sku.arTryRate}</div>
                    </div>
                    <div>
                      <div className={`text-[10px] ${subText}`}>TỒN CAS</div>
                      <div className="font-extrabold text-sm text-emerald-400">{sku.onHand - sku.reserved} sp</div>
                    </div>
                    <div>
                      <div className={`text-[10px] ${subText}`}>DOANH THU</div>
                      <div className="font-black text-base text-amber-400">{formatCurrency(sku.gmv)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {role === 'SELLER' && slideIdx === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={cardCls}>
              <h3 className="text-base font-extrabold mb-3">Radar 6 Chỉ Số Vận Hành Chuẩn Official Mall</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="74%" data={data.healthRadar}>
                    <PolarGrid stroke={gridStroke} />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: axisColor }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: axisColor }} />
                    <Radar name={shop?.brand || 'Shop'} dataKey="score" stroke="#E56B85" fill="#E56B85" fillOpacity={0.4} />
                    <Radar name="Chuẩn Mall" dataKey="benchmark" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.12} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className={cardCls + ' flex flex-col justify-center space-y-4'}>
              <h3 className="text-base font-extrabold">Tổng Kết Tài Chính 90/10 &amp; Chất Lượng</h3>
              <div className={`p-4 rounded-xl ${darkTheme ? 'bg-slate-800/70' : 'bg-slate-50'}`}>
                <div className={`text-xs ${subText}`}>Đang giữ tại Ký quỹ Escrow</div>
                <div className="text-2xl font-black text-amber-400 mt-1">{formatCurrency(data.kpis.escrowHolding)}</div>
              </div>
              <div className={`p-4 rounded-xl ${darkTheme ? 'bg-slate-800/70' : 'bg-slate-50'}`}>
                <div className={`text-xs ${subText}`}>Số dư khả dụng có thể rút ngay</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">{formatCurrency(data.kpis.payableBalance)}</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-bold text-emerald-400">
                ✓ 0 / 15 Điểm Sao Quả Tạ • 0 Vi phạm INCI/CBMP • Giữ kho CAS 0.0% hủy đơn
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM SLIDE STEPPER BAR */}
      <footer className={`px-6 py-3 border-t flex items-center justify-between gap-4 ${darkTheme ? 'border-slate-800 bg-slate-950/90' : 'border-slate-200 bg-white/95'}`}>
        <div className={`text-[11px] hidden md:block ${subText}`}>
          Phím tắt: <strong>← / →</strong> đổi slide • <strong>Space</strong> Auto-Play • <strong>F</strong> Toàn màn hình • <strong>Esc</strong> Thoát
        </div>

        <div className="flex items-center gap-2 mx-auto md:mx-0">
          <button
            onClick={prevSlide}
            className={`p-2 rounded-xl border ${darkTheme ? 'bg-slate-900 border-slate-700 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-100'}`}
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-1.5 px-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-8 bg-rose-500' : darkTheme ? 'w-2.5 bg-slate-700 hover:bg-slate-500' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
                title={s.title}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className={`p-2 rounded-xl border ${darkTheme ? 'bg-slate-900 border-slate-700 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-100'}`}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
}
