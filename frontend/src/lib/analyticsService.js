/**
 * Unified Hybrid Analytics Service (Backend Reactive API + Graceful crossZoneSync Fallback)
 * Supports multi-shop isolation for Seller and full-platform BI for Admin.
 */
import { crossZoneSync, DEMO_SHOPS } from './crossZoneSync';
import { getAdminAnalytics, PERIOD_PRESETS, formatCurrency } from '../features/admin/adminMockData';

const API_TIMEOUT_MS = 2500;

export { PERIOD_PRESETS, formatCurrency };

async function fetchJsonWithTimeout(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json?.data ?? json;
  } finally {
    clearTimeout(timer);
  }
}

function buildAuthHeaders(user) {
  const token = user?.accessToken || (typeof localStorage !== 'undefined' ? localStorage.getItem('aura_access_token') : null);
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (user?.id) headers['X-User-Id'] = user.id;
  if (user?.role) headers['X-User-Roles'] = user.role.startsWith('ROLE_') ? user.role : `ROLE_${user.role}`;
  return headers;
}

// Per-shop deterministic multipliers & product profiles so switching shops changes every chart & KPI
const SHOP_PROFILES = {
  '00000000-0000-0000-0000-000000000010': {
    scale: 1.0,
    arAdoption: 1.15,
    aovBase: 685000,
    conversionRate: 14.8,
    categories: [
      { name: 'Serum & Tinh chất', share: 46, margin: 38, color: '#E56B85' },
      { name: 'Kem dưỡng phục hồi', share: 29, margin: 34, color: '#10B981' },
      { name: 'Son môi & Makeup AR', share: 17, margin: 44, color: '#8B5CF6' },
      { name: 'Mặt nạ & Làm sạch', share: 8, margin: 30, color: '#3B82F6' }
    ],
    topSkus: [
      { sku: 'INNI-GT-80ML', name: 'Innisfree Green Tea Seed Hyaluronic Serum 80ml', sold: 312, gmv: 193440000, arTryRate: '42%', onHand: 48, reserved: 6, expDate: '2027-10-15', fefoRisk: 'SAFE' },
      { sku: 'INNI-CB-50ML', name: 'Innisfree Cherry Blossom Glow Jelly Cream 50ml', sold: 245, gmv: 117600000, arTryRate: '28%', onHand: 14, reserved: 4, expDate: '2027-01-20', fefoRisk: 'WATCH' },
      { sku: 'INNI-RET-30ML', name: 'Innisfree Retinol Cica Repair Ampoule 30ml', sold: 184, gmv: 128800000, arTryRate: '19%', onHand: 9, reserved: 2, expDate: '2027-02-05', fefoRisk: 'LOW_STOCK' },
      { sku: 'INNI-LIP-04', name: 'Innisfree Dewy Tint Lip Balm #04 Rose', sold: 290, gmv: 89900000, arTryRate: '76%', onHand: 62, reserved: 5, expDate: '2027-11-30', fefoRisk: 'SAFE' },
      { sku: 'INNI-CLAY-100', name: 'Super Volcanic Pore Clay Mask 2X 100ml', sold: 160, gmv: 54400000, arTryRate: '12%', onHand: 11, reserved: 3, expDate: '2026-12-28', fefoRisk: 'NEAR_EXPIRY' }
    ],
    healthRadar: [
      { metric: 'Giao đúng SLA', score: 98, benchmark: 92 },
      { metric: 'Chuẩn kho CAS', score: 100, benchmark: 95 },
      { metric: 'Phản hồi Chat', score: 96, benchmark: 90 },
      { metric: 'Đánh giá Shop', score: 98, benchmark: 90 },
      { metric: 'Chuẩn INCI/CBMP', score: 100, benchmark: 96 },
      { metric: 'Khách quay lại', score: 86, benchmark: 75 }
    ]
  },
  '00000000-0000-0000-0000-000000000020': {
    scale: 1.32,
    arAdoption: 0.92,
    aovBase: 890000,
    conversionRate: 13.4,
    categories: [
      { name: 'Dược mỹ phẩm trị mụn', share: 52, margin: 41, color: '#E56B85' },
      { name: 'Kem chống nắng Anthelios', share: 26, margin: 36, color: '#C5A059' },
      { name: 'Phục hồi Cicaplast B5', share: 16, margin: 39, color: '#10B981' },
      { name: 'Làm sạch dịu nhẹ', share: 6, margin: 28, color: '#3B82F6' }
    ],
    topSkus: [
      { sku: 'LRP-B5-100ML', name: 'La Roche-Posay Cicaplast Baume B5+ 100ml', sold: 420, gmv: 231000000, arTryRate: '18%', onHand: 54, reserved: 8, expDate: '2027-09-12', fefoRisk: 'SAFE' },
      { sku: 'LRP-UVM-50ML', name: 'Anthelios UVMune 400 Oil Control Fluid 50ml', sold: 356, gmv: 192240000, arTryRate: '24%', onHand: 12, reserved: 4, expDate: '2027-01-18', fefoRisk: 'LOW_STOCK' },
      { sku: 'LRP-EFF-40ML', name: 'Effaclar Duo+M Kem Giảm Mụn Chuyên Sâu', sold: 280, gmv: 138600000, arTryRate: '15%', onHand: 36, reserved: 3, expDate: '2027-08-22', fefoRisk: 'SAFE' },
      { sku: 'LRP-HYALU-30', name: 'Hyalu B5 Serum Phục Hồi Căng Bóng 30ml', sold: 198, gmv: 188100000, arTryRate: '21%', onHand: 8, reserved: 2, expDate: '2026-12-30', fefoRisk: 'NEAR_EXPIRY' },
      { sku: 'LRP-GEL-400', name: 'Effaclar Purifying Foaming Gel 400ml', sold: 215, gmv: 116100000, arTryRate: '9%', onHand: 70, reserved: 4, expDate: '2028-03-10', fefoRisk: 'SAFE' }
    ],
    healthRadar: [
      { metric: 'Giao đúng SLA', score: 99, benchmark: 92 },
      { metric: 'Chuẩn kho CAS', score: 99, benchmark: 95 },
      { metric: 'Phản hồi Chat', score: 95, benchmark: 90 },
      { metric: 'Đánh giá Shop', score: 99, benchmark: 90 },
      { metric: 'Chuẩn INCI/CBMP', score: 100, benchmark: 96 },
      { metric: 'Khách quay lại', score: 91, benchmark: 75 }
    ]
  },
  '00000000-0000-0000-0000-000000000030': {
    scale: 0.78,
    arAdoption: 1.28,
    aovBase: 540000,
    conversionRate: 16.2,
    categories: [
      { name: 'Toner Diếp Cá 77%', share: 44, margin: 37, color: '#10B981' },
      { name: 'Serum Niacinamide / TXA', share: 31, margin: 42, color: '#E56B85' },
      { name: 'Dầu tẩy trang Heartleaf', share: 17, margin: 33, color: '#C5A059' },
      { name: 'Trang điểm Tone-up AR', share: 8, margin: 40, color: '#8B5CF6' }
    ],
    topSkus: [
      { sku: 'ANUA-77-250', name: 'Anua Heartleaf 77% Soothing Toner 250ml', sold: 380, gmv: 159600000, arTryRate: '22%', onHand: 44, reserved: 5, expDate: '2027-07-19', fefoRisk: 'SAFE' },
      { sku: 'ANUA-TXA-30', name: 'Anua Niacinamide 10% + TXA 4% Dark Spot Serum', sold: 295, gmv: 141600000, arTryRate: '34%', onHand: 10, reserved: 2, expDate: '2027-01-14', fefoRisk: 'LOW_STOCK' },
      { sku: 'ANUA-OIL-200', name: 'Anua Heartleaf Pore Control Cleansing Oil', sold: 240, gmv: 93600000, arTryRate: '16%', onHand: 39, reserved: 3, expDate: '2027-11-01', fefoRisk: 'SAFE' },
      { sku: 'ANUA-PEACH-30', name: 'Anua Peach 70% Niacinamide Glow Serum', sold: 210, gmv: 96600000, arTryRate: '58%', onHand: 13, reserved: 2, expDate: '2026-12-25', fefoRisk: 'NEAR_EXPIRY' },
      { sku: 'ANUA-PAD-70', name: 'Heartleaf 77% Clear Pad (70 miếng)', sold: 172, gmv: 72240000, arTryRate: '14%', onHand: 52, reserved: 1, expDate: '2027-09-09', fefoRisk: 'SAFE' }
    ],
    healthRadar: [
      { metric: 'Giao đúng SLA', score: 95, benchmark: 92 },
      { metric: 'Chuẩn kho CAS', score: 98, benchmark: 95 },
      { metric: 'Phản hồi Chat', score: 97, benchmark: 90 },
      { metric: 'Đánh giá Shop', score: 97, benchmark: 90 },
      { metric: 'Chuẩn INCI/CBMP', score: 100, benchmark: 96 },
      { metric: 'Khách quay lại', score: 83, benchmark: 75 }
    ]
  }
};

const PERIOD_FACTOR = {
  today: { mult: 0.08, labels: ['00h', '04h', '08h', '12h', '16h', '20h', '23h'], delta: '+14.2%' },
  '7d': { mult: 0.28, labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], delta: '+18.6%' },
  '30d': { mult: 1.0, labels: ['01-05', '06-10', '11-15', '16-20', '21-25', '26-30'], delta: '+24.8%' },
  quarter: { mult: 2.9, labels: ['Tháng 10', 'Tháng 11', 'Tháng 12 (Dự phóng)'], delta: '+31.4%' },
  year: { mult: 10.8, labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'], delta: '+46.2%' }
};

/**
 * Deterministic Seller Analytics + Live crossZoneSync overlay (sync version for instant render)
 */
export function buildLocalSellerAnalytics(shop, period = '30d') {
  const activeShop = shop || DEMO_SHOPS[0];
  const profile = SHOP_PROFILES[activeShop.id] || SHOP_PROFILES[DEMO_SHOPS[0].id];
  const pConf = PERIOD_FACTOR[period] || PERIOD_FACTOR['30d'];

  const liveOrders = crossZoneSync.getOrders(activeShop.id) || [];
  const liveDisputes = crossZoneSync.getDisputes(activeShop.id) || [];
  const finance = crossZoneSync.getFinance();

  const liveGmv = liveOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
  const baseGmv = Math.round(142600000 * profile.scale * pConf.mult) + liveGmv;
  const platformFee = Math.round(baseGmv * 0.1);
  const sellerNet = baseGmv - platformFee;
  const totalOrders = Math.max(liveOrders.length, Math.round(baseGmv / profile.aovBase));
  const aov = totalOrders > 0 ? Math.round(baseGmv / totalOrders) : profile.aovBase;

  const arTryCount = Math.round(18420 * profile.scale * profile.arAdoption * pConf.mult);
  const shopViews = Math.round(arTryCount * 3.4);
  const pdpViews = Math.round(arTryCount * 1.9);
  const addToCart = Math.round(arTryCount * 0.32);

  // Build time series
  const weights = [0.76, 0.92, 0.85, 1.05, 1.18, 1.24, 1.08, 0.96, 1.04, 1.12, 1.28, 1.35];
  const sumW = pConf.labels.reduce((acc, _, i) => acc + weights[i % weights.length], 0);
  const timeSeries = pConf.labels.map((label, idx) => {
    const share = weights[idx % weights.length] / sumW;
    const gmv = Math.round(baseGmv * share);
    const fee = Math.round(gmv * 0.1);
    const net = gmv - fee;
    const orders = Math.max(1, Math.round(totalOrders * share));
    return { label, gmv, sellerPayout: net, platformFee: fee, orders };
  });

  const categories = profile.categories.map((c) => ({
    ...c,
    revenue: Math.round((baseGmv * c.share) / 100)
  }));

  const pendingOrders = liveOrders.filter((o) => o.status === 'PENDING_CONFIRMATION').length;
  const processingOrders = liveOrders.filter((o) => o.status === 'PROCESSING').length;
  const shippingOrders = liveOrders.filter((o) => o.status === 'SHIPPING').length;
  const returnOrders = liveOrders.filter((o) => o.status === 'RETURN_REQUESTED').length;
  const completedOrders = Math.max(1, totalOrders - pendingOrders - processingOrders - shippingOrders - returnOrders);

  const orderStatusDistribution = [
    { name: 'Hoàn tất', count: completedOrders, color: '#10B981' },
    { name: 'Đang giao', count: shippingOrders + Math.round(totalOrders * 0.14), color: '#3B82F6' },
    { name: 'Chờ xác nhận', count: pendingOrders + Math.round(totalOrders * 0.06), color: '#F59E0B' },
    { name: 'Đổi trả / Khiếu nại', count: returnOrders + liveDisputes.length, color: '#EF4444' }
  ];

  const lowStockCount = profile.topSkus.filter((s) => s.onHand - s.reserved < 15).length;
  const nearExpiryCount = profile.topSkus.filter((s) => s.fefoRisk === 'NEAR_EXPIRY').length;

  return {
    source: 'LOCAL_SYNC',
    fetchedAt: new Date().toISOString(),
    period,
    shop: activeShop,
    kpis: {
      gmv: baseGmv,
      gmvDelta: pConf.delta,
      sellerNet,
      platformFee,
      totalOrders,
      aov,
      arTryCount,
      arConversionRate: profile.conversionRate,
      escrowHolding: finance?.escrowHolding || 0,
      payableBalance: finance?.sellerPayableBalance || 0
    },
    todoQueue: {
      pendingOrders,
      slaUrgentOrders: pendingOrders,
      returnRequests: returnOrders,
      lowStockCount,
      nearExpiryCount,
      unreadChats: 2
    },
    timeSeries,
    categories,
    funnel: [
      { stage: 'Lượt xem Gian hàng', count: shopViews, rate: '100%', color: '#94A3B8' },
      { stage: 'Xem Chi tiết SP (PDP)', count: pdpViews, rate: `${Math.round((pdpViews / shopViews) * 100)}%`, color: '#64748B' },
      { stage: 'Thử màu Gương AR 60 FPS', count: arTryCount, rate: `${Math.round((arTryCount / pdpViews) * 100)}%`, color: '#E56B85' },
      { stage: 'Thêm vào Giỏ hàng', count: addToCart, rate: `${Math.round((addToCart / arTryCount) * 100)}%`, color: '#C5A059' },
      { stage: 'Chốt đơn Thành công', count: totalOrders, rate: `${profile.conversionRate}%`, color: '#10B981' }
    ],
    topSkus: profile.topSkus,
    orderStatusDistribution,
    healthRadar: profile.healthRadar,
    liveOrders
  };
}

/**
 * Hybrid async loader for Seller Analytics (tries Backend API, falls back cleanly to Local Sync)
 */
export async function fetchSellerAnalytics(shop, period = '30d', user = null) {
  const local = buildLocalSellerAnalytics(shop, period);
  if (!shop?.id) return local;

  try {
    const headers = buildAuthHeaders(user);
    const [orderStats, ledgerStats, invAlerts] = await Promise.all([
      fetchJsonWithTimeout(`/api/orders/analytics/shop/${shop.id}?period=${encodeURIComponent(period)}`, headers),
      fetchJsonWithTimeout(`/api/ledger/analytics?period=${encodeURIComponent(period)}&shopId=${shop.id}`, headers).catch(() => null),
      fetchJsonWithTimeout('/api/inventory/alerts?threshold=15', headers).catch(() => null)
    ]);

    if (orderStats && typeof orderStats.totalGmv === 'number' && orderStats.totalOrders > 0) {
      const gmv = orderStats.totalGmv;
      const platformFee = ledgerStats?.platformCommission ?? Math.round(gmv * 0.1);
      const sellerNet = ledgerStats?.sellerPayable ?? (gmv - platformFee);
      return {
        ...local,
        source: 'LIVE_API',
        fetchedAt: new Date().toISOString(),
        kpis: {
          ...local.kpis,
          gmv,
          platformFee,
          sellerNet,
          totalOrders: orderStats.totalOrders,
          aov: orderStats.aov || Math.round(gmv / Math.max(1, orderStats.totalOrders))
        },
        todoQueue: {
          ...local.todoQueue,
          pendingOrders: orderStats.pendingCount ?? local.todoQueue.pendingOrders,
          lowStockCount: Array.isArray(invAlerts) ? invAlerts.length : local.todoQueue.lowStockCount
        }
      };
    }
  } catch {
    // Graceful fallback to LOCAL_SYNC when backend microservices are offline
  }

  return local;
}

/**
 * Extended Admin BI Analytics (sync local model + live crossZoneSync)
 */
export function buildLocalAdminBiAnalytics(period = '7d') {
  const base = getAdminAnalytics(period);
  const finance = crossZoneSync.getFinance();
  const assignments = crossZoneSync.getAssignments();
  const auditLogs = crossZoneSync.getAuditLogs();
  const broadcasts = crossZoneSync.getBroadcasts();

  const gmvTotal = base.kpis.gmv.value;
  const commission10 = Math.round(gmvTotal * 0.1);
  const seller90 = gmvTotal - commission10;
  const escrow = finance?.escrowHolding || base.kpis.commissionRatio.escrowHolding;

  const hourlyHeatmap = [
    { hour: '00h-04h', orders: 42, gmv: 24500000, peak: false },
    { hour: '04h-08h', orders: 68, gmv: 39200000, peak: false },
    { hour: '08h-12h', orders: 196, gmv: 128400000, peak: true },
    { hour: '12h-16h', orders: 245, gmv: 162000000, peak: true },
    { hour: '16h-20h', orders: 218, gmv: 149500000, peak: true },
    { hour: '20h-24h', orders: 312, gmv: 224800000, peak: true }
  ];

  const carrierBreakdown = [
    { name: 'Aura Express (2H Nội thành)', share: 44, onTimeRate: 99.1, avgHours: 1.8, color: '#E56B85' },
    { name: 'Giao Hàng Tiết Kiệm (GHTK)', share: 34, onTimeRate: 96.4, avgHours: 26.5, color: '#C5A059' },
    { name: 'Giao Hàng Nhanh (GHN)', share: 22, onTimeRate: 95.8, avgHours: 29.0, color: '#3B82F6' }
  ];

  const beautyTechImpact = [
    { segment: 'Đơn có Thử AR VTO 60 FPS', conversion: 15.2, aov: 845000, returnRate: 0.6 },
    { segment: 'Đơn có Tư vấn AI GraphRAG', conversion: 12.8, aov: 790000, returnRate: 0.9 },
    { segment: 'Đơn Mua sắm Thông thường', conversion: 4.6, aov: 520000, returnRate: 2.1 }
  ];

  const ledgerWaterfall = base.timeSeries.map((pt) => ({
    label: pt.label,
    commission10: pt.platformRevenue,
    seller90: pt.sellerPayout,
    gmv: pt.gmv,
    orders: pt.orders
  }));

  return {
    ...base,
    source: 'LOCAL_SYNC',
    fetchedAt: new Date().toISOString(),
    period,
    ledgerIntegrity: {
      totalDebit: gmvTotal,
      totalCredit: commission10 + seller90,
      diff: gmvTotal - (commission10 + seller90),
      commission10,
      seller90,
      escrowHolding: escrow,
      isBalanced: gmvTotal === commission10 + seller90
    },
    ledgerWaterfall,
    hourlyHeatmap,
    carrierBreakdown,
    beautyTechImpact,
    forecast30dGmv: Math.round(gmvTotal * 1.18),
    assignments,
    auditLogs,
    broadcasts
  };
}

/**
 * Hybrid async loader for Admin Analytics (tries Backend API, falls back cleanly to Local Sync)
 */
export async function fetchAdminAnalytics(period = '7d', user = null) {
  const local = buildLocalAdminBiAnalytics(period);
  try {
    const headers = buildAuthHeaders(user);
    const [platformStats, ledgerStats] = await Promise.all([
      fetchJsonWithTimeout(`/api/orders/analytics/platform?period=${encodeURIComponent(period)}`, headers),
      fetchJsonWithTimeout(`/api/ledger/analytics?period=${encodeURIComponent(period)}`, headers).catch(() => null)
    ]);

    if (platformStats && typeof platformStats.totalGmv === 'number' && platformStats.totalOrders > 0) {
      const gmv = platformStats.totalGmv;
      const commission10 = ledgerStats?.platformCommission ?? Math.round(gmv * 0.1);
      const seller90 = ledgerStats?.sellerPayable ?? (gmv - commission10);
      return {
        ...local,
        source: 'LIVE_API',
        fetchedAt: new Date().toISOString(),
        kpis: {
          ...local.kpis,
          gmv: { ...local.kpis.gmv, value: gmv, formatted: formatCurrency(gmv) },
          platformRevenue: { ...local.kpis.platformRevenue, value: commission10, formatted: formatCurrency(commission10) }
        },
        ledgerIntegrity: {
          ...local.ledgerIntegrity,
          totalDebit: gmv,
          totalCredit: commission10 + seller90,
          diff: gmv - (commission10 + seller90),
          commission10,
          seller90,
          isBalanced: gmv === commission10 + seller90
        }
      };
    }
  } catch {
    // Graceful fallback to LOCAL_SYNC when backend microservices are offline
  }
  return local;
}
