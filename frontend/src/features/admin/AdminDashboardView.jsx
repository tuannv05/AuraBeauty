import React, { useState, useEffect, useMemo, Component } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingBag, RotateCcw, Store,
  Package, ShieldAlert, AlertTriangle, RefreshCw, CheckCircle2,
  ArrowUpRight, Clock, Award, Activity, Server, Eye, ExternalLink,
  ChevronRight, Sparkles, Filter, ShieldCheck, Check, X, Info,
  Presentation, Download, FileText, Sliders, Megaphone
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, Legend, PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import {
  PERIOD_PRESETS,
  getAdminAnalytics,
  formatCurrency
} from './adminMockData';
import { crossZoneSync } from '../../lib/crossZoneSync';
import { buildLocalAdminBiAnalytics, fetchAdminAnalytics } from '../../lib/analyticsService';
import { exportToCsv, exportExecutivePdfReport } from '../../lib/reportExporter';
import { NumberTicker, AnimatedBadge, MotionCard, SpringButton } from '../../components/ui';

/**
 * Isolated Error Boundary for individual widgets ensuring Zero Blank Screen
 */
export class WidgetErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('WidgetErrorBoundary caught error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRetry) this.props.onRetry();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="aura-glass-panel"
          style={{
            padding: '24px',
            borderRadius: '18px',
            background: 'rgba(254, 242, 242, 0.85)',
            border: '1px solid #FECACA',
            textAlign: 'center',
            minHeight: this.props.minHeight || '160px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px'
          }}
        >
          <AlertTriangle size={32} style={{ color: '#EF4444' }} />
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#991B1B' }}>
              {this.props.title || 'Không thể hiển thị khối dữ liệu này'}
            </div>
            <div style={{ fontSize: '12px', color: '#B91C1C', marginTop: '4px' }}>
              {this.state.error?.message || 'Đã xảy ra lỗi không mong muốn trong quá trình kết xuất.'}
            </div>
          </div>
          <button
            onClick={this.handleRetry}
            className="btn-pill-soft"
            style={{ fontSize: '12px', padding: '6px 16px', background: '#fff', border: '1px solid #FECACA' }}
          >
            Tải lại thẻ này
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Custom Tooltip for AreaChart (VND Currency)
 */
const CustomAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(12px)',
          border: '1px solid #F6D8DF',
          borderRadius: '12px',
          padding: '12px 16px',
          boxShadow: '0 8px 24px rgba(229,107,133,0.12)',
          fontSize: '12.5px',
          minWidth: '200px'
        }}
      >
        <div style={{ fontWeight: 800, color: '#1C1815', marginBottom: '8px', borderBottom: '1px solid #F6D8DF', paddingBottom: '4px' }}>
          Mốc thời gian: {label}
        </div>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
            <span style={{ color: entry.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color, display: 'inline-block' }} />
              {entry.name}:
            </span>
            <span style={{ fontWeight: 700, color: '#1C1815' }}>
              {formatCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

/**
 * Custom Tooltip for BarChart
 */
const CustomBarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(12px)',
          border: '1px solid #F6D8DF',
          borderRadius: '12px',
          padding: '10px 14px',
          boxShadow: '0 8px 24px rgba(229,107,133,0.12)',
          fontSize: '12px'
        }}
      >
        <div style={{ fontWeight: 800, color: '#1C1815', marginBottom: '4px' }}>{data.name}</div>
        <div style={{ color: '#64748B' }}>
          Doanh số: <strong style={{ color: '#E56B85' }}>{formatCurrency(data.revenue)}</strong> ({data.share}%)
        </div>
      </div>
    );
  }
  return null;
};

export default function AdminDashboardView({ onNavigateTab, onOpenPresentation, onOpenBroadcast, onAddToast }) {
  const [period, setPeriod] = useState('7d');
  const [simulatedState, setSimulatedState] = useState('data'); // 'data' | 'loading' | 'empty' | 'error'
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [analytics, setAnalytics] = useState(() => buildLocalAdminBiAnalytics('7d'));
  const [assignments, setAssignments] = useState(() => crossZoneSync.getAssignments());

  // Subscribe to reactive crossZoneSync + Hybrid API
  useEffect(() => {
    let active = true;
    fetchAdminAnalytics(period).then((res) => {
      if (active) setAnalytics(res);
    });
    const syncData = () => {
      setAnalytics(buildLocalAdminBiAnalytics(period));
      setAssignments(crossZoneSync.getAssignments());
    };
    const unsubscribe = crossZoneSync?.subscribe ? crossZoneSync.subscribe(syncData) : () => {};
    return () => {
      active = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [period]);

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    setIsRefreshing(true);
    fetchAdminAnalytics(newPeriod).then((res) => {
      setAnalytics(res);
      setIsRefreshing(false);
    });
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchAdminAnalytics(period).then((res) => {
      setAnalytics(res);
      setIsRefreshing(false);
    });
  };

  const handleAssignQueue = (queueKey, assignee) => {
    const next = crossZoneSync.assignTask(queueKey, assignee);
    setAssignments(next);
    onAddToast?.({ type: 'success', message: `Đã điều phối hàng đợi cho ${assignee}` });
  };

  const handleExportOverviewCsv = () => {
    const label = PERIOD_PRESETS.find((p) => p.id === period)?.label || period;
    exportToCsv(
      `aura-admin-overview-${period}.csv`,
      ['Mốc thời gian', 'Tổng GMV (VND)', 'Hoa hồng Sàn 10% (VND)', 'Công nợ Seller 90% (VND)', 'Số đơn'],
      analytics.timeSeries.map((t) => [t.label, t.gmv, t.platformRevenue, t.sellerPayout, t.orders])
    );
    onAddToast?.({ type: 'success', message: `Đã xuất báo cáo tổng quan sàn (${label}) sang CSV.` });
  };

  const handleExportOverviewPdf = () => {
    const label = PERIOD_PRESETS.find((p) => p.id === period)?.label || period;
    const ok = exportExecutivePdfReport({
      title: 'Báo Cáo Điều Hành Tổng Quan Sàn — Aura Beauty Mall',
      subtitle: 'Hội tụ GMV, Hoa hồng Sổ cái kép 10/90, Trung tâm Xử lý Khiếu nại & Hoàn tiền & Hạ tầng 7 Microservices',
      periodLabel: label,
      scopeLabel: 'Toàn Sàn Aura Beauty Mall',
      kpis: [
        { label: 'Tổng GMV', value: analytics.kpis.gmv.formatted, delta: analytics.kpis.gmv.delta },
        { label: 'Doanh thu Sàn (10%)', value: analytics.kpis.platformRevenue.formatted, delta: analytics.kpis.platformRevenue.delta },
        { label: 'Đơn đang xử lý', value: `${analytics.kpis.activeOrders.value} kiện`, delta: analytics.kpis.activeOrders.delta },
        { label: 'AOV trung bình', value: analytics.kpis.aov.formatted, delta: analytics.kpis.aov.delta }
      ],
      tables: [
        {
          title: 'Top 5 Gian Hàng Đóng Góp GMV Cao Nhất',
          headers: ['Hạng', 'Gian hàng', 'Đơn', 'Tổng GMV', 'Hoa hồng 10%', 'Đánh giá'],
          rows: analytics.topSellers.map((s) => [s.rank, s.name, s.orders, formatCurrency(s.gmv), formatCurrency(s.commissionPaid), `★ ${s.rating}`])
        }
      ]
    });
    if (!ok) onAddToast?.({ type: 'warning', message: 'Vui lòng cho phép popup trình duyệt để lưu PDF.' });
  };

  const kpis = analytics.kpis;

  // --------------------------------------------------------------------------
  // STATE 1: LOADING SKELETON
  // --------------------------------------------------------------------------
  if (simulatedState === 'loading' || isRefreshing) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Top Control Bar with State Selector */}
        <div
          className="aura-glass-panel"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 18px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid #F6D8DF'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Trạng thái mô phỏng:</span>
            {['data', 'loading', 'empty', 'error'].map((st) => (
              <button
                key={st}
                onClick={() => setSimulatedState(st)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: simulatedState === st ? 800 : 600,
                  border: simulatedState === st ? '1px solid #E56B85' : '1px solid #CBD5E1',
                  background: simulatedState === st ? '#FCE8EC' : '#fff',
                  color: simulatedState === st ? '#E56B85' : '#64748B',
                  cursor: 'pointer'
                }}
              >
                {st.toUpperCase()}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={13} className="animate-spin" /> Đang tải dữ liệu chỉ huy sàn...
          </span>
        </div>

        {/* 9 Bento Skeletons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className="aura-glass-panel"
              style={{
                height: '110px',
                borderRadius: '16px',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite'
              }}
            >
              <div style={{ width: '60%', height: '14px', background: '#E2E8F0', borderRadius: '4px' }} />
              <div style={{ width: '85%', height: '24px', background: '#CBD5E1', borderRadius: '6px' }} />
              <div style={{ width: '40%', height: '10px', background: '#E2E8F0', borderRadius: '4px' }} />
            </div>
          ))}
        </div>

        {/* Charts Skeleton */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
          <div
            className="aura-glass-panel"
            style={{
              height: '320px',
              borderRadius: '18px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }}
          />
          <div
            className="aura-glass-panel"
            style={{
              height: '320px',
              borderRadius: '18px',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }}
          />
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE 2: EMPTY STATE
  // --------------------------------------------------------------------------
  if (simulatedState === 'empty') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Top Control Bar with State Selector */}
        <div
          className="aura-glass-panel"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 18px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid #F6D8DF'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Trạng thái mô phỏng:</span>
            {['data', 'loading', 'empty', 'error'].map((st) => (
              <button
                key={st}
                onClick={() => setSimulatedState(st)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: simulatedState === st ? 800 : 600,
                  border: simulatedState === st ? '1px solid #E56B85' : '1px solid #CBD5E1',
                  background: simulatedState === st ? '#FCE8EC' : '#fff',
                  color: simulatedState === st ? '#E56B85' : '#64748B',
                  cursor: 'pointer'
                }}
              >
                {st.toUpperCase()}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '12px', color: '#64748B' }}>Chế độ kiểm thử hàng đợi rỗng</span>
        </div>

        <div
          className="aura-glass-panel"
          style={{
            padding: '60px 24px',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid #F6D8DF',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px'
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#FDF2F4',
              border: '2px dashed #F6D8DF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E56B85',
              marginBottom: '8px'
            }}
          >
            <Sparkles size={36} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1C1815', margin: 0 }}>
            Hệ Thống Vận Hành Hoàn Hảo — Không Có Tác Vụ Tồn Đọng
          </h3>
          <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '520px', lineHeight: 1.6, margin: 0 }}>
            Tất cả các đơn hàng, khiếu nại tranh chấp, hồ sơ thẩm định Mall và hoạt chất độc hại INCI đã được xử lý triệt để. Số dư tài chính Escrow đang được khóa an toàn.
          </p>
          <button
            onClick={() => setSimulatedState('data')}
            className="btn-pill-primary"
            style={{ marginTop: '12px', fontSize: '13px', padding: '10px 24px' }}
          >
            Quay lại chế độ Bàn Chỉ Huy đầy đủ
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE 3: ERROR STATE
  // --------------------------------------------------------------------------
  if (simulatedState === 'error') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Top Control Bar with State Selector */}
        <div
          className="aura-glass-panel"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 18px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid #F6D8DF'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>Trạng thái mô phỏng:</span>
            {['data', 'loading', 'empty', 'error'].map((st) => (
              <button
                key={st}
                onClick={() => setSimulatedState(st)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  fontSize: '11.5px',
                  fontWeight: simulatedState === st ? 800 : 600,
                  border: simulatedState === st ? '1px solid #E56B85' : '1px solid #CBD5E1',
                  background: simulatedState === st ? '#FCE8EC' : '#fff',
                  color: simulatedState === st ? '#E56B85' : '#64748B',
                  cursor: 'pointer'
                }}
              >
                {st.toUpperCase()}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '12px', color: '#EF4444', fontWeight: 700 }}>Chế độ kiểm thử lỗi ngoại lệ</span>
        </div>

        <div
          className="aura-glass-panel"
          style={{
            padding: '50px 24px',
            borderRadius: '20px',
            background: 'rgba(254, 242, 242, 0.9)',
            border: '1px solid #FECACA',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px'
          }}
        >
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: '#FEE2E2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <AlertTriangle size={34} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#991B1B', margin: 0 }}>
            Không Thể Đồng Bộ Dữ Liệu Bàn Chỉ Huy Sàn
          </h3>
          <p style={{ fontSize: '13.5px', color: '#B91C1C', maxWidth: '520px', lineHeight: 1.6, margin: 0 }}>
            Dịch vụ thống kê thời gian thực phản hồi chậm hoặc tạm gián đoạn. Bất biến Sổ cái kép và tài khoản Escrow vẫn được bảo vệ nguyên tử trên hệ thống lõi.
          </p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button
              onClick={() => setSimulatedState('data')}
              className="btn-pill-primary"
              style={{ fontSize: '13px', padding: '10px 24px', background: '#DC2626' }}
            >
              Thử lại ngay
            </button>
            <button
              onClick={() => handleManualRefresh()}
              className="btn-pill-soft"
              style={{ fontSize: '13px', padding: '10px 20px', background: '#fff', border: '1px solid #FECACA' }}
            >
              Làm mới kết nối
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STATE 4: FULL DATA DASHBOARD
  // --------------------------------------------------------------------------
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* =====================================================================
          1. TOP EXECUTIVE CONTROL BAR (Date Filter + State Switcher)
      ===================================================================== */}
      <div
        className="aura-glass-panel"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '14px',
          padding: '14px 20px',
          borderRadius: '18px',
          background: 'rgba(255, 255, 255, 0.88)',
          border: '1px solid #F6D8DF',
          boxShadow: '0 4px 16px rgba(229,107,133,0.04)'
        }}
      >
        {/* Date Range Selector Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 750, color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} style={{ color: '#E56B85' }} /> Khoảng thời gian:
          </span>
          <div style={{ display: 'flex', background: '#FCE8EC', padding: '3px', borderRadius: '12px', gap: '3px' }}>
            {PERIOD_PRESETS.map((p) => {
              const isSelected = period === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handlePeriodChange(p.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '9px',
                    fontSize: '12px',
                    fontWeight: isSelected ? 800 : 600,
                    border: 'none',
                    background: isSelected ? '#E56B85' : 'transparent',
                    color: isSelected ? '#fff' : '#64748B',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease'
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Action Bar: Presentation + Export + Broadcast + Diagnostics */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', position: 'relative' }}>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: '9999px',
              background: analytics.source === 'LIVE_API' ? '#ECFDF5' : '#F8FAFC',
              color: analytics.source === 'LIVE_API' ? '#059669' : '#64748B',
              border: analytics.source === 'LIVE_API' ? '1px solid #A7F3D0' : '1px solid #E2E8F0'
            }}
          >
            ● {analytics.source === 'LIVE_API' ? 'Live API' : 'Local Sync'}
          </span>

          <button
            onClick={() => onOpenPresentation?.({ period, analytics })}
            style={{
              padding: '7px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 800,
              border: 'none',
              background: 'linear-gradient(135deg, #1C1815 0%, #334155 100%)',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Presentation size={14} /> Trình Chiếu
          </button>

          <button
            onClick={handleExportOverviewCsv}
            className="btn-pill-soft"
            style={{ padding: '7px 12px', fontSize: '11.5px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '5px', background: '#fff', border: '1px solid #F6D8DF', color: '#334155' }}
          >
            <Download size={13} /> CSV
          </button>

          <button
            onClick={handleExportOverviewPdf}
            className="btn-pill-soft"
            style={{ padding: '7px 12px', fontSize: '11.5px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '5px', background: '#fff', border: '1px solid #F6D8DF', color: '#334155' }}
          >
            <FileText size={13} /> PDF
          </button>

          {onOpenBroadcast && (
            <button
              onClick={onOpenBroadcast}
              className="btn-pill-soft"
              style={{ padding: '7px 12px', fontSize: '11.5px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '5px', background: '#FCE8EC', border: '1px solid #F6D8DF', color: '#E56B85' }}
            >
              <Megaphone size={13} /> Phát Thông Báo
            </button>
          )}

          {/* Sync / Refresh Button */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="btn-pill-soft"
            style={{
              padding: '7px 12px',
              fontSize: '11.5px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: '#fff',
              border: '1px solid #F6D8DF',
              color: '#1C1815'
            }}
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-[#E56B85]' : 'text-[#64748B]'} />
            <span>Làm mới</span>
          </button>

          {/* Collapsible UI State Diagnostics (Hidden from main executive bar) */}
          <button
            onClick={() => setShowDiagnostics((v) => !v)}
            title="Chẩn đoán 4 trạng thái UI"
            style={{
              padding: '7px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              background: showDiagnostics ? '#FCE8EC' : '#F8FAFC',
              color: showDiagnostics ? '#E56B85' : '#64748B',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Sliders size={14} />
          </button>

          {showDiagnostics && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '42px',
                zIndex: 40,
                background: '#fff',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '8px 10px',
                boxShadow: '0 10px 25px rgba(15,23,42,0.12)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#94A3B8' }}>CHẨN ĐOÁN UI:</span>
              {['data', 'loading', 'empty', 'error'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setSimulatedState(st);
                    setShowDiagnostics(false);
                  }}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '10.5px',
                    fontWeight: simulatedState === st ? 800 : 600,
                    border: simulatedState === st ? '1px solid #E56B85' : '1px solid #E2E8F0',
                    background: simulatedState === st ? '#FCE8EC' : '#fff',
                    color: simulatedState === st ? '#E56B85' : '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  {st.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          2. 9 BENTO METRIC & KPI CARDS (Shopify Polaris / Medusa Benchmarks)
      ===================================================================== */}
      <WidgetErrorBoundary title="Lỗi kết xuất Thẻ Chỉ Số KPI" onRetry={handleManualRefresh}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
          
          {/* Card 1: Gross GMV */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(253,248,240,0.85) 100%)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 4px 16px rgba(197,160,89,0.06)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>TỔNG GMV GIAO DỊCH</span>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#10B981', background: '#ECFDF5', padding: '2px 8px', borderRadius: '9999px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <TrendingUp size={11} /> {kpis.gmv.delta}
              </span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815', letterSpacing: '-0.5px' }}>
              {kpis.gmv.formatted}
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
              {kpis.gmv.note} ({PERIOD_PRESETS.find(p => p.id === period)?.label})
            </div>
          </div>

          {/* Card 2: 10% Platform Revenue */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(254,242,244,0.85) 100%)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 4px 16px rgba(229,107,133,0.06)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>DOANH THU THUẦN SÀN</span>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#E56B85', background: '#FCE8EC', padding: '2px 8px', borderRadius: '9999px' }}>
                10% HOA HỒNG
              </span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#E56B85', letterSpacing: '-0.5px' }}>
              {kpis.platformRevenue.formatted}
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
              Đã ghi nhận vào Sổ cái kép ({kpis.platformRevenue.delta})
            </div>
          </div>

          {/* Card 3: 10/90 Commission Split & Escrow Holding */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #F6D8DF'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>TỶ LỆ ĐỐI SOÁT 10/90</span>
              <ShieldCheck size={14} style={{ color: '#C5A059' }} />
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: '#1C1815' }}>
              {kpis.commissionRatio.label}
            </div>
            {/* Dual color progress bar */}
            <div style={{ width: '100%', height: '7px', background: '#F1F5F9', borderRadius: '9999px', display: 'flex', overflow: 'hidden', margin: '8px 0 6px' }}>
              <div style={{ width: '10%', background: '#C5A059' }} title="10% Phí sàn" />
              <div style={{ width: '90%', background: '#E56B85' }} title="90% Công nợ Shop" />
            </div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              Ký quỹ Escrow: <strong style={{ color: '#1C1815' }}>{kpis.commissionRatio.escrowFormatted}</strong>
            </div>
          </div>

          {/* Card 4: Active Orders */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #F6D8DF'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>ĐƠN HÀNG ĐANG XỬ LÝ</span>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#3B82F6', background: '#EFF6FF', padding: '2px 8px', borderRadius: '9999px' }}>
                ĐANG GIAO
              </span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815' }}>
              <NumberTicker value={kpis.activeOrders.value} /> <span style={{ fontSize: '14px', fontWeight: 600, color: '#64748B' }}>kiện</span>
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
              {kpis.activeOrders.note} ({kpis.activeOrders.delta})
            </div>
          </div>

          {/* Card 5: Pending Claims & Refunds */}
          <div
            onClick={() => onNavigateTab && onNavigateTab('disputes')}
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: kpis.pendingDisputes.value > 0 ? 'rgba(254, 242, 242, 0.85)' : 'rgba(255, 255, 255, 0.88)',
              border: kpis.pendingDisputes.value > 0 ? '1px solid #FECACA' : '1px solid #F6D8DF',
              cursor: 'pointer',
              transition: 'all 0.18s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: kpis.pendingDisputes.value > 0 ? '#991B1B' : '#64748B' }}>
                KHIẾU NẠI &amp; HOÀN TIỀN CHỜ XỬ LÝ
              </span>
              <RotateCcw size={14} style={{ color: kpis.pendingDisputes.value > 0 ? '#DC2626' : '#64748B' }} />
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: kpis.pendingDisputes.value > 0 ? '#DC2626' : '#1C1815' }}>
              <NumberTicker value={kpis.pendingDisputes.value} /> <span style={{ fontSize: '14px', fontWeight: 600 }}>yêu cầu</span>
            </div>
            <div style={{ fontSize: '11px', color: kpis.pendingDisputes.value > 0 ? '#B91C1C' : '#94A3B8', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={11} /> SLA xử lý: &lt; {kpis.pendingDisputes.urgentSlaHours}h (Bấm để xử lý ngay)
            </div>
          </div>

          {/* Card 6: Seller Approvals */}
          <div
            onClick={() => onNavigateTab && onNavigateTab('merchants')}
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #F6D8DF',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>HỒ SƠ SHOP CHỜ DUYỆT</span>
              <Store size={14} style={{ color: '#E56B85' }} />
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815' }}>
              <NumberTicker value={kpis.sellerApprovals.value} /> <span style={{ fontSize: '14px', fontWeight: 600, color: '#64748B' }}>hồ sơ</span>
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
              Thẩm định số GPKD & CBMP Official Mall
            </div>
          </div>

          {/* Card 7: Catalog INCI Safety Queue */}
          <div
            onClick={() => onNavigateTab && onNavigateTab('products')}
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: kpis.catalogInciQueue.flaggedToxic > 0 ? 'rgba(254, 243, 199, 0.75)' : 'rgba(255, 255, 255, 0.88)',
              border: kpis.catalogInciQueue.flaggedToxic > 0 ? '1px solid #FDE68A' : '1px solid #F6D8DF',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: kpis.catalogInciQueue.flaggedToxic > 0 ? '#92400E' : '#64748B' }}>
                HÀNG ĐỢI KIỂM DUYỆT INCI
              </span>
              <ShieldAlert size={14} style={{ color: '#D97706' }} />
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815' }}>
              <NumberTicker value={kpis.catalogInciQueue.value} /> <span style={{ fontSize: '13px', fontWeight: 700, color: '#DC2626' }}>({kpis.catalogInciQueue.flaggedToxic} CẢNH BÁO ĐỘC)</span>
            </div>
            <div style={{ fontSize: '11px', color: '#92400E', marginTop: '6px' }}>
              {kpis.catalogInciQueue.note}
            </div>
          </div>

          {/* Card 8: Return & Dispute Rate */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #F6D8DF'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>TỶ LỆ KHIẾU NẠI SÀN</span>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#10B981', background: '#ECFDF5', padding: '2px 8px', borderRadius: '9999px' }}>
                {kpis.returnDisputeRate.health}
              </span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815' }}>
              {kpis.returnDisputeRate.rate}
            </div>
            <div style={{ fontSize: '11px', color: '#10B981', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <TrendingDown size={11} /> {kpis.returnDisputeRate.delta} so với kỳ trước
            </div>
          </div>

          {/* Card 9: Average Order Value (AOV) */}
          <div
            className="aura-glass-panel"
            style={{
              padding: '16px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.88)',
              border: '1px solid #F6D8DF'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>GIÁ TRỊ ĐƠN TRUNG BÌNH (AOV)</span>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#10B981', background: '#ECFDF5', padding: '2px 8px', borderRadius: '9999px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <TrendingUp size={11} /> {kpis.aov.delta}
              </span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#1C1815' }}>
              {kpis.aov.formatted}
            </div>
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '6px' }}>
              {kpis.aov.note}
            </div>
          </div>

        </div>
      </WidgetErrorBoundary>

      {/* =====================================================================
          3. INTERACTIVE RECHARTS VISUALIZATIONS (AreaChart + Donut Chart)
      ===================================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1.2fr)', gap: '18px' }}>
        
        {/* Left: Revenue Trend AreaChart (GMV vs Platform Revenue) */}
        <WidgetErrorBoundary title="Lỗi biểu đồ Xu hướng Doanh thu">
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.05)',
              display: 'flex',
              flexDirection: 'column',
              minHeight: '380px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={16} style={{ color: '#E56B85' }} />
                  Xu Hướng GMV & Doanh Thu Sàn (10% Phí Cố Định)
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Phân tầng dòng tiền theo thời gian thực — Hạch toán tự động qua Double-Entry Ledger
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11.5px', fontWeight: 700 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#C5A059' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#C5A059', display: 'inline-block' }} />
                  Tổng GMV Sàn
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#E56B85' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E56B85', display: 'inline-block' }} />
                  10% Doanh Thu Sàn
                </span>
              </div>
            </div>

            <div style={{ width: '100%', height: '290px', minHeight: '290px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.timeSeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGmvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A059" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C5A059" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="areaRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E56B85" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#E56B85" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => v >= 1000000000 ? `${(v/1000000000).toFixed(1)}B` : v >= 1000000 ? `${(v/1000000).toFixed(0)}M` : `${v}`}
                  />
                  <Tooltip content={<CustomAreaTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="gmv"
                    name="Tổng GMV"
                    stroke="#C5A059"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaGmvGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="platformRevenue"
                    name="10% Hoa hồng"
                    stroke="#E56B85"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaRevGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </WidgetErrorBoundary>

        {/* Right: Order Status Distribution (Donut PieChart) */}
        <WidgetErrorBoundary title="Lỗi biểu đồ Trạng thái Đơn hàng">
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.05)',
              display: 'flex',
              flexDirection: 'column',
              minHeight: '380px'
            }}
          >
            <div style={{ marginBottom: '12px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShoppingBag size={16} style={{ color: '#E56B85' }} />
                Phân Bố Trạng Thái Đơn Hàng
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                Tổng cộng: <strong style={{ color: '#1C1815' }}>{analytics.totalOrderCount}</strong> đơn hàng toàn sàn
              </p>
            </div>

            <div style={{ width: '100%', height: '220px', minHeight: '220px', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.orderStatusDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {analytics.orderStatusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name, item) => [`${val} đơn (${item.payload.percentage}%)`, name]}
                    contentStyle={{
                      background: 'rgba(255,255,255,0.96)',
                      borderRadius: '10px',
                      border: '1px solid #F6D8DF',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Summary Label */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                  pointerEvents: 'none'
                }}
              >
                <div style={{ fontSize: '20px', fontWeight: 850, color: '#1C1815' }}>
                  {analytics.totalOrderCount}
                </div>
                <div style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700 }}>ĐƠN HÀNG</div>
              </div>
            </div>

            {/* Status Legend Chips */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: 'auto', paddingTop: '8px' }}>
              {analytics.orderStatusDistribution.map((st) => (
                <div
                  key={st.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 8px',
                    borderRadius: '8px',
                    background: '#F8FAFC',
                    fontSize: '11px'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#334155', fontWeight: 600 }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: st.color }} />
                    {st.name}
                  </span>
                  <span style={{ fontWeight: 800, color: '#1C1815' }}>{st.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </WidgetErrorBoundary>

      </div>

      {/* =====================================================================
          4. CATEGORY BREAKDOWN (BarChart) + TOP SELLERS TABLE
      ===================================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1.8fr)', gap: '18px' }}>
        
        {/* Left: Category Sales Horizontal BarChart */}
        <WidgetErrorBoundary title="Lỗi biểu đồ Ngành hàng Mỹ phẩm">
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.05)',
              display: 'flex',
              flexDirection: 'column',
              minHeight: '340px'
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0 }}>
                Doanh Số Theo Danh Mục Mỹ Phẩm
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                Thị phần ngành hàng theo doanh thu thực tế
              </p>
            </div>

            <div style={{ width: '100%', height: '240px', minHeight: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.categoryBreakdown}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis
                    type="number"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickFormatter={(v) => `${(v/1000000).toFixed(0)}M`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#475569"
                    fontSize={11}
                    width={100}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                    {analytics.categoryBreakdown.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </WidgetErrorBoundary>

        {/* Right: Top 5 Mall Sellers Table */}
        <WidgetErrorBoundary title="Lỗi bảng Xếp hạng Gian hàng">
          <div
            className="aura-glass-panel"
            style={{
              padding: '20px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #F6D8DF',
              boxShadow: '0 8px 24px rgba(229,107,133,0.05)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={16} style={{ color: '#C5A059' }} />
                  Top 5 Gian Hàng Đóng Góp GMV Cao Nhất
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                  Doanh số & Hoa hồng 10% đã nộp về sàn
                </p>
              </div>
              <button
                onClick={() => onNavigateTab && onNavigateTab('merchants')}
                className="btn-pill-soft"
                style={{ fontSize: '11.5px', padding: '5px 12px', background: '#FCE8EC', color: '#E56B85', border: 'none', fontWeight: 750 }}
              >
                Xem tất cả Shop &rarr;
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #F1F5F9', color: '#64748B', fontWeight: 700 }}>
                    <th style={{ padding: '8px 6px' }}>HẠNG</th>
                    <th style={{ padding: '8px 10px' }}>GIAN HÀNG MALL</th>
                    <th style={{ padding: '8px 8px', textAlign: 'right' }}>ĐƠN</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>TỔNG GMV</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>10% HOA HỒNG</th>
                    <th style={{ padding: '8px 6px', textAlign: 'center' }}>ĐÁNH GIÁ</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topSellers.map((seller) => (
                    <tr
                      key={seller.name}
                      style={{ borderBottom: '1px solid #F8FAFC', transition: 'background 0.15s ease' }}
                    >
                      <td style={{ padding: '10px 6px' }}>
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            background: seller.rank === 1 ? '#FEF3C7' : seller.rank === 2 ? '#E2E8F0' : seller.rank === 3 ? '#FFEDD5' : '#F1F5F9',
                            color: seller.rank === 1 ? '#D97706' : seller.rank === 2 ? '#475569' : seller.rank === 3 ? '#C2410C' : '#64748B',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '11px'
                          }}
                        >
                          {seller.rank}
                        </span>
                      </td>
                      <td style={{ padding: '10px 10px' }}>
                        <div style={{ fontWeight: 750, color: '#1C1815' }}>{seller.name}</div>
                        <div style={{ fontSize: '11px', color: '#94A3B8' }}>{seller.category}</div>
                      </td>
                      <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 650, color: '#334155' }}>
                        {seller.orders}
                      </td>
                      <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 800, color: '#1C1815' }}>
                        {formatCurrency(seller.gmv)}
                      </td>
                      <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 750, color: '#E56B85' }}>
                        {formatCurrency(seller.commissionPaid)}
                      </td>
                      <td style={{ padding: '10px 6px', textAlign: 'center', fontWeight: 700, color: '#F59E0B' }}>
                        ★ {seller.rating}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </WidgetErrorBoundary>

      </div>

      {/* =====================================================================
          5. OPERATIONAL TRIAGE QUEUES (Hàng Đợi Xử Lý Tác Vụ Khẩn Cấp)
      ===================================================================== */}
      <WidgetErrorBoundary title="Lỗi hàng đợi tác vụ khẩn cấp">
        <div
          className="aura-glass-panel"
          style={{
            padding: '20px',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.92)',
            border: '1px solid #F6D8DF',
            boxShadow: '0 8px 24px rgba(229,107,133,0.05)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} style={{ color: '#E56B85' }} />
                Hàng Đợi Điều Phối & Tác Vụ Khẩn Cấp (Operational Triage Hub)
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 0 0' }}>
                Các nghiệp vụ cần Quản trị viên, Auditor hoặc Kế toán phê duyệt ngay trong ngày
              </p>
            </div>
            <span style={{ fontSize: '11.5px', background: '#FCE8EC', color: '#E56B85', padding: '3px 10px', borderRadius: '9999px', fontWeight: 800 }}>
              SLA TIÊU CHUẨN &lt; 24H
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            
            {/* Triage 1: Xử lý khiếu nại & hoàn tiền */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 750, color: '#991B1B' }}>XỬ LÝ KHIẾU NẠI &amp; HOÀN TIỀN</span>
                  <span style={{ fontSize: '11px', background: '#DC2626', color: '#fff', padding: '2px 7px', borderRadius: '9999px', fontWeight: 800 }}>
                    {analytics.triageCounts.disputes} chờ xử lý
                  </span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#7F1D1D', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  Yêu cầu trả hàng, hoàn tiền và khiếu nại đơn hàng giữa Người mua &amp; Gian hàng cần xử lý.
                </p>
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', color: '#991B1B' }}>
                  <span>Phụ trách:</span>
                  <select
                    value={assignments.disputes || 'ROLE_ADMIN (Tổng Quản Trị)'}
                    onChange={(e) => handleAssignQueue('disputes', e.target.value)}
                    style={{ flex: 1, fontSize: '10.5px', padding: '3px 6px', borderRadius: '6px', border: '1px solid #FCA5A5', background: '#fff', color: '#1E293B', fontWeight: 700 }}
                  >
                    <option value="ROLE_ADMIN (Tổng Quản Trị)">ROLE_ADMIN (Tổng Quản Trị)</option>
                    <option value="Lê Thanh (STAFF_AUDITOR)">Lê Thanh (STAFF_AUDITOR)</option>
                    <option value="Hoàng Minh (STAFF_ACCOUNTANT)">Hoàng Minh (STAFF_ACCOUNTANT)</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab && onNavigateTab('disputes')}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#DC2626',
                  color: '#fff',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                Vào Trung Tâm Khiếu Nại &rarr;
              </button>
            </div>

            {/* Triage 2: Phê duyệt rút tiền Shop */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 750, color: '#166534' }}>DUYỆT GIẢI NGÂN VÍ SHOP</span>
                  <span style={{ fontSize: '11px', background: '#16A34A', color: '#fff', padding: '2px 7px', borderRadius: '9999px', fontWeight: 800 }}>
                    {analytics.triageCounts.payouts} lệnh rút
                  </span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#14532D', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  Đối soát Sổ cái kép và giải ngân 90% doanh thu tích lũy về tài khoản ngân hàng Shop.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab && onNavigateTab('finance')}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#16A34A',
                  color: '#fff',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                Kiểm Toán & Duyệt Tiền &rarr;
              </button>
            </div>

            {/* Triage 3: Cảnh báo độc chất INCI */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 750, color: '#92400E' }}>CẢNH BÁO ĐỘC CHẤT INCI</span>
                  <span style={{ fontSize: '11px', background: '#D97706', color: '#fff', padding: '2px 7px', borderRadius: '9999px', fontWeight: 800 }}>
                    {analytics.triageCounts.inciSafety} vi phạm
                  </span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#78350F', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  Phát hiện sản phẩm chứa Corticoid / Thủy ngân theo ASEAN Cosmetic Directive.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab && onNavigateTab('products')}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#D97706',
                  color: '#fff',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                Xem Báo Cáo Độc Chất &rarr;
              </button>
            </div>

            {/* Triage 4: Thẩm định hồ sơ Mall */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: '#FDF2F8',
                border: '1px solid #FBCFE8',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 750, color: '#9D174D' }}>THẨM ĐỊNH OFFICIAL MALL</span>
                  <span style={{ fontSize: '11px', background: '#DB2777', color: '#fff', padding: '2px 7px', borderRadius: '9999px', fontWeight: 800 }}>
                    {analytics.triageCounts.merchants} hồ sơ
                  </span>
                </div>
                <p style={{ fontSize: '11.5px', color: '#831843', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  Xét duyệt hồ sơ GPKD và giấy chứng nhận số CBMP của Some By Mi Vietnam.
                </p>
              </div>
              <button
                onClick={() => onNavigateTab && onNavigateTab('merchants')}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#DB2777',
                  color: '#fff',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 750,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                Thẩm Định Gian Hàng &rarr;
              </button>
            </div>

          </div>
        </div>
      </WidgetErrorBoundary>

      {/* =====================================================================
          6. MICROSERVICES APM SYSTEM HEALTH DOCK (7 Services)
      ===================================================================== */}
      <WidgetErrorBoundary title="Lỗi giám sát APM Microservices">
        <div
          className="aura-glass-panel"
          style={{
            padding: '18px 20px',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #F6D8DF',
            boxShadow: '0 8px 24px rgba(229,107,133,0.05)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#1C1815', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Server size={16} style={{ color: '#10B981' }} />
                Giám Sát APM Cụm 7 Microservices Mutiny Reactive
              </h3>
              <p style={{ fontSize: '12px', color: '#64748B', margin: '3px 0 0 0' }}>
                Hạ tầng kiến trúc Hexagonal Quarkus 3.15 — 100% Non-blocking Vert.x EventLoop
              </p>
            </div>
            <span style={{ fontSize: '11.5px', background: '#ECFDF5', color: '#059669', padding: '3px 10px', borderRadius: '9999px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
              TẤT CẢ DỊCH VỤ HOẠT ĐỘNG TỐT (7/7 UP)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            {analytics.apmServices.map((svc) => (
              <div
                key={svc.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: '12px',
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 750, color: '#1E293B' }}>{svc.name}</span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#059669', background: '#D1FAE5', padding: '1px 6px', borderRadius: '4px' }}>
                    :{svc.port} UP
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                  <span>Latency: <strong style={{ color: '#059669' }}>{svc.latency}</strong></span>
                  <span>Uptime: <strong>{svc.uptime}</strong></span>
                </div>
                <div style={{ fontSize: '10px', color: '#94A3B8', fontStyle: 'italic', marginTop: '2px' }}>
                  {svc.type}
                </div>
              </div>
            ))}
          </div>
        </div>
      </WidgetErrorBoundary>

    </div>
  );
}
