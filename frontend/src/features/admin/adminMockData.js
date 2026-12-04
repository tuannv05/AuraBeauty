/**
 * Centralized Admin Analytics & Operational Mock Data Generator
 * Multi-period deterministic modeling with reactive crossZoneSync integration.
 */
import { crossZoneSync } from '../../lib/crossZoneSync';

// Helper format currency VND
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0₫';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

export const PERIOD_PRESETS = [
  { id: 'today', label: 'Hôm nay' },
  { id: '7d', label: '7 ngày qua' },
  { id: '30d', label: '30 ngày qua' },
  { id: 'quarter', label: 'Quý này (Q4)' },
  { id: 'year', label: 'Năm 2026' }
];

// Time-series templates based on selected period
const TIME_SERIES_TEMPLATES = {
  today: [
    { label: '00:00', gmv: 1200000, platformRevenue: 120000, sellerPayout: 1080000, orders: 3 },
    { label: '04:00', gmv: 850000, platformRevenue: 85000, sellerPayout: 765000, orders: 2 },
    { label: '08:00', gmv: 3400000, platformRevenue: 340000, sellerPayout: 3060000, orders: 7 },
    { label: '12:00', gmv: 5600000, platformRevenue: 560000, sellerPayout: 5040000, orders: 12 },
    { label: '16:00', gmv: 4200000, platformRevenue: 420000, sellerPayout: 3780000, orders: 9 },
    { label: '20:00', gmv: 6800000, platformRevenue: 680000, sellerPayout: 6120000, orders: 15 },
    { label: '23:59', gmv: 2450000, platformRevenue: 245000, sellerPayout: 2205000, orders: 5 }
  ],
  '7d': [
    { label: 'T2 (16/11)', gmv: 16500000, platformRevenue: 1650000, sellerPayout: 14850000, orders: 35 },
    { label: 'T3 (17/11)', gmv: 18200000, platformRevenue: 1820000, sellerPayout: 16380000, orders: 38 },
    { label: 'T4 (18/11)', gmv: 15900000, platformRevenue: 1590000, sellerPayout: 14310000, orders: 32 },
    { label: 'T5 (19/11)', gmv: 21400000, platformRevenue: 2140000, sellerPayout: 19260000, orders: 46 },
    { label: 'T6 (20/11)', gmv: 26800000, platformRevenue: 2680000, sellerPayout: 24120000, orders: 58 },
    { label: 'T7 (21/11)', gmv: 32500000, platformRevenue: 3250000, sellerPayout: 29250000, orders: 70 },
    { label: 'CN (22/11)', gmv: 28900000, platformRevenue: 2890000, sellerPayout: 26010000, orders: 62 }
  ],
  '30d': [
    { label: '01-05/11', gmv: 85000000, platformRevenue: 8500000, sellerPayout: 76500000, orders: 185 },
    { label: '06-10/11', gmv: 92400000, platformRevenue: 9240000, sellerPayout: 83160000, orders: 198 },
    { label: '11-15/11', gmv: 115000000, platformRevenue: 11500000, sellerPayout: 103500000, orders: 245 },
    { label: '16-20/11', gmv: 108600000, platformRevenue: 10860000, sellerPayout: 97740000, orders: 230 },
    { label: '21-25/11', gmv: 124500000, platformRevenue: 12450000, sellerPayout: 112050000, orders: 268 },
    { label: '26-30/11', gmv: 98500000, platformRevenue: 9850000, sellerPayout: 88650000, orders: 212 }
  ],
  quarter: [
    { label: 'Tháng 10', gmv: 480000000, platformRevenue: 48000000, sellerPayout: 432000000, orders: 1040 },
    { label: 'Tháng 11', gmv: 624000000, platformRevenue: 62400000, sellerPayout: 561600000, orders: 1338 },
    { label: 'Tháng 12 (Dự phóng)', gmv: 750000000, platformRevenue: 75000000, sellerPayout: 675000000, orders: 1610 }
  ],
  year: [
    { label: 'T1', gmv: 380000000, platformRevenue: 38000000, sellerPayout: 342000000, orders: 810 },
    { label: 'T2', gmv: 340000000, platformRevenue: 34000000, sellerPayout: 306000000, orders: 740 },
    { label: 'T3', gmv: 420000000, platformRevenue: 42000000, sellerPayout: 378000000, orders: 900 },
    { label: 'T4', gmv: 460000000, platformRevenue: 46000000, sellerPayout: 414000000, orders: 980 },
    { label: 'T5', gmv: 510000000, platformRevenue: 51000000, sellerPayout: 459000000, orders: 1090 },
    { label: 'T6', gmv: 580000000, platformRevenue: 58000000, sellerPayout: 522000000, orders: 1240 },
    { label: 'T7', gmv: 620000000, platformRevenue: 62000000, sellerPayout: 558000000, orders: 1320 },
    { label: 'T8', gmv: 650000000, platformRevenue: 65000000, sellerPayout: 585000000, orders: 1390 },
    { label: 'T9', gmv: 690000000, platformRevenue: 69000000, sellerPayout: 621000000, orders: 1470 },
    { label: 'T10', gmv: 740000000, platformRevenue: 74000000, sellerPayout: 666000000, orders: 1580 },
    { label: 'T11', gmv: 810000000, platformRevenue: 81000000, sellerPayout: 729000000, orders: 1720 },
    { label: 'T12', gmv: 890000000, platformRevenue: 89000000, sellerPayout: 801000000, orders: 1910 }
  ]
};

// Category distribution
export const CATEGORY_BREAKDOWN = [
  { name: 'Serum & Tinh chất đặc trị', revenue: 64200000, share: 40.1, color: '#C5A059' },
  { name: 'Kem dưỡng & Phục hồi da', revenue: 44800000, share: 28.0, color: '#E56B85' },
  { name: 'Nước hoa & Tinh dầu cao cấp', revenue: 25600000, share: 16.0, color: '#3B82F6' },
  { name: 'Son môi & Trang điểm AR', revenue: 16000000, share: 10.0, color: '#10B981' },
  { name: 'Chống nắng & Làm sạch da', revenue: 9600000, share: 5.9, color: '#8B5CF6' }
];

// Top Sellers
export const TOP_SELLERS = [
  {
    rank: 1,
    name: 'Innisfree Official Store',
    category: 'Mỹ phẩm thiên nhiên Hàn Quốc',
    isMall: true,
    orders: 482,
    gmv: 184500000,
    commissionPaid: 18450000,
    rating: 4.95,
    marketShare: 31.2
  },
  {
    rank: 2,
    name: 'Some By Mi Vietnam',
    category: 'Đặc trị mụn & AHA-BHA-PHA',
    isMall: true,
    orders: 345,
    gmv: 122800000,
    commissionPaid: 12280000,
    rating: 4.88,
    marketShare: 20.8
  },
  {
    rank: 3,
    name: 'La Roche-Posay Official',
    category: 'Dược mỹ phẩm chăm sóc da nhạy cảm',
    isMall: true,
    orders: 290,
    gmv: 114600000,
    commissionPaid: 11460000,
    rating: 4.92,
    marketShare: 19.4
  },
  {
    rank: 4,
    name: 'Anua Heartleaf Official',
    category: 'Làm dịu da nhạy cảm & Toner diếp cá',
    isMall: true,
    orders: 215,
    gmv: 86400000,
    commissionPaid: 8640000,
    rating: 4.85,
    marketShare: 14.6
  },
  {
    rank: 5,
    name: 'L’Oréal Paris Flagship',
    category: 'Dưỡng tóc & Trang điểm thời thượng',
    isMall: true,
    orders: 178,
    gmv: 68200000,
    commissionPaid: 6820000,
    rating: 4.79,
    marketShare: 11.5
  }
];

// 7 Microservices APM System Status
export const APM_MICROSERVICES = [
  {
    id: 'gw-8080',
    name: 'API Gateway (Edge Router)',
    port: 8080,
    status: 'UP',
    latency: '12ms',
    throughput: '1,420 req/s',
    uptime: '99.99%',
    memory: '142 MB',
    type: 'Reactive Vert.x Non-blocking'
  },
  {
    id: 'acc-8081',
    name: 'Account & RBAC Service',
    port: 8081,
    status: 'UP',
    latency: '18ms',
    throughput: '380 req/s',
    uptime: '99.98%',
    memory: '198 MB',
    type: 'Quarkus 3.15 Mutiny + PostgreSQL'
  },
  {
    id: 'cat-8082',
    name: 'Catalog & INCI Safety Service',
    port: 8082,
    status: 'UP',
    latency: '24ms',
    throughput: '620 req/s',
    uptime: '99.95%',
    memory: '215 MB',
    type: 'Quarkus + Panache MongoDB'
  },
  {
    id: 'inv-8083',
    name: 'Inventory CAS & FEFO Engine',
    port: 8083,
    status: 'UP',
    latency: '15ms',
    throughput: '890 req/s',
    uptime: '100.0%',
    memory: '180 MB',
    type: 'Atomic CAS Concurrency'
  },
  {
    id: 'ord-8084',
    name: 'Order Saga Choreography Service',
    port: 8084,
    status: 'UP',
    latency: '22ms',
    throughput: '410 req/s',
    uptime: '99.97%',
    memory: '240 MB',
    type: 'Quarkus + Kafka Outbox'
  },
  {
    id: 'pay-8085',
    name: 'Payment & Double-Entry Ledger',
    port: 8085,
    status: 'UP',
    latency: '16ms',
    throughput: '350 req/s',
    uptime: '100.0%',
    memory: '210 MB',
    type: 'Double-Entry Invariant (Debit=Credit)'
  },
  {
    id: 'ai-8086',
    name: 'AI Advisor & RAG Cosmeceutical',
    port: 8086,
    status: 'UP',
    latency: '45ms',
    throughput: '140 req/s',
    uptime: '99.92%',
    memory: '310 MB',
    type: 'ASEAN INCI Safety Screener'
  }
];

/**
 * Calculates dynamic analytics combining pre-calculated templates with live crossZoneSync data
 */
export function getAdminAnalytics(period = '7d') {
  const syncFinance = crossZoneSync?.getFinance ? crossZoneSync.getFinance() : null;
  const syncOrders = crossZoneSync?.getOrders ? crossZoneSync.getOrders() : [];
  const syncDisputes = crossZoneSync?.getDisputes ? crossZoneSync.getDisputes() : [];

  const timeSeries = TIME_SERIES_TEMPLATES[period] || TIME_SERIES_TEMPLATES['7d'];

  // Sum GMV from time series
  const baseGmv = timeSeries.reduce((acc, curr) => acc + curr.gmv, 0);
  const baseOrders = timeSeries.reduce((acc, curr) => acc + curr.orders, 0);
  
  // Real active orders from sync
  const realActiveOrders = (syncOrders || []).filter(o => 
    o.status === 'PROCESSING' || o.status === 'SHIPPING' || o.status === 'CONFIRMED' || o.status === 'PENDING'
  ).length;

  const realPendingDisputes = (syncDisputes || []).filter(d => 
    d.status === 'ARBITRATION_PENDING' || d.status === 'UNDER_REVIEW'
  ).length;

  const realPendingWithdrawals = syncFinance?.pendingWithdrawRequests?.length || 0;
  const realEscrowHolding = syncFinance?.escrowHolding || 38500000;
  const realPlatformRevenue = syncFinance?.totalRevenueAccumulated || Math.round(baseGmv * 0.1);

  // Status distribution for PieChart
  const completedCount = Math.round(baseOrders * 0.64);
  const shippingCount = Math.round(baseOrders * 0.18) + (realActiveOrders > 0 ? 2 : 0);
  const processingCount = Math.round(baseOrders * 0.12) + (realActiveOrders > 0 ? 1 : 0);
  const disputedCount = Math.max(realPendingDisputes, Math.round(baseOrders * 0.06));

  const totalOrderCount = completedCount + shippingCount + processingCount + disputedCount;

  const orderStatusDistribution = [
    { name: 'Hoàn tất', count: completedCount, percentage: 64, color: '#10B981' },
    { name: 'Đang giao hàng', count: shippingCount, percentage: 18, color: '#3B82F6' },
    { name: 'Đang đóng gói', count: processingCount, percentage: 12, color: '#F59E0B' },
    { name: 'Tranh chấp / Đổi trả', count: disputedCount, percentage: 6, color: '#E56B85' }
  ];

  const aov = Math.round(baseGmv / Math.max(1, baseOrders));

  return {
    period,
    kpis: {
      gmv: {
        value: baseGmv,
        formatted: formatCurrency(baseGmv),
        delta: '+18.4%',
        trend: 'up',
        note: 'so với kỳ trước'
      },
      platformRevenue: {
        value: realPlatformRevenue,
        formatted: formatCurrency(realPlatformRevenue),
        delta: '+19.2%',
        trend: 'up',
        note: '10% hoa hồng sàn'
      },
      commissionRatio: {
        platformPercent: 10,
        sellerPercent: 90,
        label: '10% Sàn / 90% Seller',
        escrowFormatted: formatCurrency(realEscrowHolding)
      },
      activeOrders: {
        value: Math.max(realActiveOrders, 14),
        delta: '+12.5%',
        trend: 'up',
        note: 'Đang vận chuyển & đóng gói'
      },
      pendingDisputes: {
        value: realPendingDisputes,
        urgentSlaHours: 18,
        note: 'Yêu cầu đổi trả/hoàn tiền chờ xử lý'
      },
      sellerApprovals: {
        value: 1, // 'Some By Mi' pending approval
        totalActive: 4,
        note: 'Hồ sơ Mall chờ thẩm định'
      },
      catalogInciQueue: {
        value: 1, // prod-004 pending
        flaggedToxic: 1, // prod-005 flagged
        note: '1 chờ duyệt, 1 chứa chất cấm'
      },
      returnDisputeRate: {
        rate: '1.24%',
        health: 'TỐT (< 1.5%)',
        delta: '-0.3%',
        trend: 'down'
      },
      aov: {
        value: aov,
        formatted: formatCurrency(aov),
        delta: '+5.8%',
        trend: 'up',
        note: 'Giá trị đơn trung bình'
      }
    },
    timeSeries,
    orderStatusDistribution,
    totalOrderCount,
    categoryBreakdown: CATEGORY_BREAKDOWN,
    topSellers: TOP_SELLERS,
    apmServices: APM_MICROSERVICES,
    triageCounts: {
      disputes: realPendingDisputes,
      payouts: realPendingWithdrawals,
      inciSafety: 1,
      merchants: 1
    }
  };
}
