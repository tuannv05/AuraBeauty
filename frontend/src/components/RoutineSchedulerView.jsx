import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck,
  Plus,
  Trash2,
  ChevronRight,
  Info,
  Droplets,
  Layers,
  ShoppingBag,
  Network
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../api';
import { CosmeticKnowledgeGraphModal } from '../features/graphify';

const DEFAULT_MORNING_STEPS = [
  { id: 'm1', stepNum: 1, name: 'Sữa rửa mặt tạo bọt dịu nhẹ pH 5.5', product: MOCK_PRODUCTS[4], time: '07:00', duration: '1 phút' },
  { id: 'm2', stepNum: 2, name: 'Toner cân bằng & Nước hoa hồng', product: null, customText: 'Nước hoa hồng không cồn làm dịu', time: '07:02', duration: '30 giây' },
  { id: 'm3', stepNum: 3, name: 'Serum Cấp nước Hyaluronic Acid tầng sâu', product: MOCK_PRODUCTS[0], time: '07:04', duration: '2 phút' },
  { id: 'm4', stepNum: 4, name: 'Kem chống nắng quang phổ rộng SPF50+ PA++++', product: MOCK_PRODUCTS[3], time: '07:08', duration: '2 dải ngón tay' }
];

const DEFAULT_EVENING_STEPS = [
  { id: 'e1', stepNum: 1, name: 'Tẩy trang Micellar làm sạch sâu bã nhờn', product: null, customText: 'Nước tẩy trang dịu nhẹ Bioderma/LRP', time: '21:30', duration: '2 phút' },
  { id: 'e2', stepNum: 2, name: 'Sữa rửa mặt Ceramide củng cố màng lipid', product: MOCK_PRODUCTS[4], time: '21:33', duration: '1 phút' },
  { id: 'e3', stepNum: 3, name: 'Serum Giảm mụn & Phục hồi thâm đỏ', product: MOCK_PRODUCTS[1], time: '21:36', duration: '3 giọt' },
  { id: 'e4', stepNum: 4, name: 'Tinh chất ốc sên tái tạo màng ẩm', product: MOCK_PRODUCTS[2], time: '21:40', duration: '2 lần bơm' }
];

// Active ingredients clash rules matrix
const INCI_CONFLICTS = [
  {
    actives: ['Retinol', 'BHA (Salicylic Acid)'],
    severity: 'high',
    title: 'Xung Đột Nồng Độ Axit & Bong Tróc',
    warning: 'Không nên thoa Retinol và BHA trong cùng một buổi tối. Cả 2 hoạt chất đều có tính bạt sừng mạnh, dễ gây rát đỏ và suy yếu hàng rào bảo vệ da.',
    recommendation: 'Áp dụng phương pháp Skin Cycling: Đêm 1 dùng BHA tẩy tế bào chết → Đêm 2 dùng Retinol → Đêm 3 & 4 phục hồi với B5/Ceramide.'
  },
  {
    actives: ['Vitamin C (L-AA)', 'Niacinamide'],
    severity: 'medium',
    title: 'Lệch Độ pH Sinh Lý',
    warning: 'Vitamin C dạng L-AA cần pH thấp (< 3.5) để hoạt động, trong khi Niacinamide bền vững ở pH 5.5 - 6.5. Dùng sát nhau có thể giảm hiệu năng và gây đỏ bừng mặt tạm thời.',
    recommendation: 'Dùng Vitamin C vào buổi sáng trước kem chống nắng để tăng cường chống oxy hóa; dùng Niacinamide vào buổi tối để kiềm dầu mờ thâm.'
  },
  {
    actives: ['AHA (Glycolic Acid)', 'Retinol'],
    severity: 'high',
    title: 'Nguy Cơ Quá Tải Biểu Bì',
    warning: 'Tẩy da chết hóa học AHA kết hợp Retinol cùng lúc có thể phá vỡ màng lipid tự nhiên.',
    recommendation: 'Dùng cách ngày hoặc dùng AHA buổi sáng và Retinol buổi tối có kẹp kem dưỡng ẩm.'
  }
];

export default function RoutineSchedulerView({
  skinProfile,
  onAddToCart,
  onAddToast,
  onSelectProduct
}) {
  const [activeTab, setActiveTab] = useState('morning'); // 'morning', 'evening', 'conflicts', 'calendar'
  const [currentDay, setCurrentDay] = useState(14); // Day 14 of 28
  const [completedSteps, setCompletedSteps] = useState({ m1: true, m2: true, m3: true, m4: false });
  const [isGraphModalOpen, setIsGraphModalOpen] = useState(false);

  const toggleStepDone = (id) => {
    setCompletedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
    if (!completedSteps[id] && onAddToast) {
      onAddToast({ type: 'success', message: 'Tuyệt vời! Đã hoàn thành một bước chăm sóc da hôm nay.' });
    }
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px clamp(16px, 3vw, 40px)' }}>
      {/* Editorial Title */}
      <div style={{ marginBottom: '24px' }}>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(26px, 3vw, 34px)',
            fontWeight: 800,
            color: '#141416',
            letterSpacing: '-0.02em',
            margin: '0 0 6px 0'
          }}
        >
          TRUNG TÂM AI DA LIỄU & CHU TRÌNH 28 NGÀY
        </h1>
        <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
          Trợ lý da liễu AI Dermatology Copilot kết hợp đồ thị tri thức INCI và chu trình dưỡng da cá nhân hóa.
        </p>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* =====================================================================
            CỘT TRÁI (Col-span-5 hoặc 6): AI DERMATOLOGY COPILOT & ĐỒ THỊ INCI
            ===================================================================== */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Card 1: AI Dermatology Copilot Chat */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.90)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(246, 216, 223, 0.8)',
              borderRadius: '24px',
              padding: '24px',
              boxShadow: '0 16px 36px rgba(229,107,133,0.10)'
            }}
          >
            {/* Header with Skin Tone Badge */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#141416' }}>
                AI Dermatology Copilot
              </span>
              <span
                style={{
                  background: '#FEF3C7',
                  color: '#92400E',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  letterSpacing: '0.04em'
                }}
              >
                Tông da: WARM • ITA 38°
              </span>
            </div>

            {/* Chat Bubbles */}
            <div className="space-y-3 mb-4" style={{ minHeight: '180px' }}>
              <div className="flex justify-end">
                <div style={{ background: '#FCE8EC', color: '#141416', borderRadius: '16px 16px 4px 16px', padding: '10px 14px', fontSize: '12.5px', maxWidth: '80%' }}>
                  Hãy tìm da dầu có thể dùng gì với nồng độ an toàn?
                </div>
              </div>
              <div className="flex justify-end">
                <div style={{ background: '#FCE8EC', color: '#141416', borderRadius: '16px 16px 4px 16px', padding: '10px 14px', fontSize: '12.5px', maxWidth: '80%' }}>
                  Khi tôi dùng Retinol có cần thoa kem chống nắng kỹ không?
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#E56B85', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', flexShrink: 0 }}>
                  ✨
                </div>
                <div style={{ background: '#F8FAFC', color: '#334155', border: '1px solid #E2E8F0', borderRadius: '16px 16px 16px 4px', padding: '10px 14px', fontSize: '12.5px', maxWidth: '85%', lineHeight: 1.45 }}>
                  Với làn da dầu nhạy cảm, bạn nên kết hợp <strong>Niacinamide 10%</strong> buổi sáng kèm kem chống nắng kiềm dầu, và <strong>Retinol 0.5%</strong> xen kẽ buổi tối để phục hồi cấu trúc biểu bì mà không làm bí tắc lỗ chân lông.
                </div>
              </div>
            </div>

            {/* Chat Input */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="Nhập câu hỏi về hoạt chất hoặc chu trình da..."
                style={{
                  flex: 1,
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '999px',
                  padding: '10px 16px',
                  fontSize: '12.5px',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                style={{
                  background: '#141416',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px 18px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Gửi
              </button>
            </div>
          </div>

          {/* Card 2: ĐỒ THỊ HOẠT CHẤT INCI (Molecular Knowledge Graph) */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.90)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(246, 216, 223, 0.8)',
              borderRadius: '24px',
              padding: '24px',
              boxShadow: '0 16px 36px rgba(229,107,133,0.10)',
              position: 'relative'
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#141416', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                ĐỒ THỊ HOẠT CHẤT INCI
              </span>
              <button
                onClick={() => setIsGraphModalOpen(true)}
                style={{ background: 'none', border: 'none', color: '#E56B85', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
              >
                Mở rộng đồ thị ↗
              </button>
            </div>

            {/* SVG Molecular Graph Canvas */}
            <div style={{ position: 'relative', width: '100%', height: '220px', background: '#FAF9F8', borderRadius: '18px', overflow: 'hidden', border: '1px solid #F1EFEA' }}>
              <svg width="100%" height="100%" viewBox="0 0 460 220" style={{ position: 'absolute', inset: 0 }}>
                {/* Green Synergy Lines */}
                <line x1="80" y1="110" x2="160" y2="70" stroke="#22C55E" strokeWidth="2.5" />
                <line x1="160" y1="70" x2="260" y2="70" stroke="#22C55E" strokeWidth="2.5" />
                <line x1="80" y1="110" x2="140" y2="160" stroke="#22C55E" strokeWidth="2" strokeDasharray="4 2" />
                <line x1="140" y1="160" x2="220" y2="150" stroke="#22C55E" strokeWidth="2" />
                
                {/* Red Conflict Lines */}
                <line x1="260" y1="70" x2="360" y2="150" stroke="#EF4444" strokeWidth="3" />
                <line x1="220" y1="150" x2="360" y2="150" stroke="#EF4444" strokeWidth="3" />

                {/* Nodes */}
                {/* Node 1: Niacinamide */}
                <circle cx="80" cy="110" r="16" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
                <text x="80" y="114" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803D">B3</text>
                
                {/* Node 2: Vitamin C */}
                <circle cx="160" cy="70" r="18" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
                <text x="160" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803D">Vit C</text>

                {/* Node 3: Kem chống nắng */}
                <circle cx="260" cy="70" r="20" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
                <text x="260" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803D">SPF</text>

                {/* Node 4: Hyaluronic */}
                <circle cx="140" cy="160" r="15" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
                <text x="140" y="164" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">HA</text>

                {/* Node 5: AHA/BHA */}
                <circle cx="220" cy="150" r="17" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
                <text x="220" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#B91C1C">BHA</text>

                {/* Node 6: Retinol (Conflict) */}
                <circle cx="360" cy="150" r="20" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2.5" />
                <text x="360" y="154" textAnchor="middle" fontSize="9" fontWeight="700" fill="#B91C1C">Retinol</text>
              </svg>

              {/* Legends Overlay */}
              <div style={{ position: 'absolute', top: '10px', right: '12px', background: 'rgba(255,255,255,0.85)', padding: '6px 10px', borderRadius: '8px', fontSize: '10.5px' }}>
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  Synergy: Vit C + Kem chống nắng
                </div>
                <div className="flex items-center gap-1.5 text-red-700 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                  Xung đột: Retinol × AHA/BHA
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            CỘT PHẢI (Col-span-6): CHU TRÌNH DƯỠNG DA 28 NGÀY (AM & PM TABLE)
            ===================================================================== */}
        <div className="lg:col-span-6">
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(246, 216, 223, 0.85)',
              borderRadius: '24px',
              padding: '24px',
              boxShadow: '0 18px 40px rgba(229,107,133,0.10)'
            }}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#141416', letterSpacing: '-0.01em', margin: 0 }}>
                CHU TRÌNH DƯỠNG DA 28 NGÀY
              </h2>
              <span style={{ fontSize: '11.5px', color: '#166534', fontWeight: 750, background: '#DCFCE7', padding: '2px 8px', borderRadius: '6px' }}>
                ✓ Chu kỳ ngày 14/28
              </span>
            </div>

            {/* BẢNG BUỔI SÁNG (AM) */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Sun size={16} style={{ color: '#F59E0B' }} />
                <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#141416' }}>
                  Buổi Sáng (AM)
                </span>
              </div>

              <div className="bg-[#FAF9F8] rounded-xl p-3 border border-[#F1EFEA]">
                <div className="grid grid-cols-12 text-[11px] font-bold text-slate-400 pb-2 border-b border-slate-200 uppercase">
                  <div className="col-span-2">Thời gian</div>
                  <div className="col-span-5">Sản phẩm khuyến nghị</div>
                  <div className="col-span-3">Ghi chú lâm sàng</div>
                  <div className="col-span-2 text-right">Nhãn</div>
                </div>

                {/* Morning Steps */}
                <div className="divide-y divide-slate-100">
                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">08:00</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-001.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Sữa rửa mặt Cleanser</div>
                        <span className="text-[10.5px] text-slate-400">pH 5.5 dịu nhẹ</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Làm sạch dịu nhẹ màng lipid</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded">Sáng khỏe</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">08:05</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-102-main.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Serum Vitamin C 15%</div>
                        <span className="text-[10.5px] text-slate-400">Chống oxy hóa</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Tăng hiệu quả kem chống nắng</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded">Mờ thâm</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">08:10</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-115-main.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Kem Chống Nắng SPF50+</div>
                        <span className="text-[10.5px] text-slate-400">Quang phổ rộng</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Bảo vệ tia UV 8 tiếng</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">Bảo vệ</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* BẢNG BUỔI TỐI (PM) */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Moon size={16} style={{ color: '#3B82F6' }} />
                <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#141416' }}>
                  Buổi Tối (PM)
                </span>
              </div>

              <div className="bg-[#FAF9F8] rounded-xl p-3 border border-[#F1EFEA]">
                <div className="grid grid-cols-12 text-[11px] font-bold text-slate-400 pb-2 border-b border-slate-200 uppercase">
                  <div className="col-span-2">Thời gian</div>
                  <div className="col-span-5">Sản phẩm khuyến nghị</div>
                  <div className="col-span-3">Ghi chú lâm sàng</div>
                  <div className="col-span-2 text-right">Nhãn</div>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">20:00</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-001.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Nước Tẩy Trang & Rửa Mặt</div>
                        <span className="text-[10.5px] text-slate-400">Double cleansing</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Làm sạch bụi mịn & bã nhờn</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded">Deep Clean</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">20:15</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-020-main.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Retinol Tái Tạo Tế Bào</div>
                        <span className="text-[10.5px] text-slate-400">Tăng sinh Collagen</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Tránh dùng chung AHA/BHA</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">Tái sinh</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 text-xs py-3 items-center">
                    <div className="col-span-2 font-bold text-slate-700">20:25</div>
                    <div className="col-span-5 flex items-center gap-2">
                      <img src="/products/PROD-CRW-115-main.jpg" alt="" className="w-8 h-8 object-contain rounded bg-white p-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Kem Dưỡng Khóa Ẩm Ceramide</div>
                        <span className="text-[10.5px] text-slate-400">Màng bảo vệ</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-[11px] text-slate-500">Khóa ẩm & làm dịu da qua đêm</div>
                    <div className="col-span-2 text-right">
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded">Phục hồi</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* GOLDEN CTA: THÊM TRỌN BỘ VÀO GIỎ */}
            <button
              onClick={() => {
                if (onAddToCart) {
                  onAddToCart(MOCK_PRODUCTS[0], MOCK_PRODUCTS[0].variants?.[0], 1);
                  onAddToCart(MOCK_PRODUCTS[1], MOCK_PRODUCTS[1].variants?.[0], 1);
                }
                if (onAddToast) onAddToast({ type: 'success', message: '✨ Đã thêm trọn bộ Routine 28 ngày vào giỏ hàng!' });
              }}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #D4AF37 0%, #C5A059 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '999px',
                padding: '14px',
                fontSize: '13.5px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(212, 175, 55, 0.35)',
                transition: 'transform 150ms ease'
              }}
              className="hover:scale-[1.01]"
            >
              <Sparkles size={16} />
              <span>THÊM TRỌN BỘ VÀO GIỎ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cosmetic Knowledge Graph Modal (Graphify Integration) */}
      <CosmeticKnowledgeGraphModal
        isOpen={isGraphModalOpen}
        onClose={() => setIsGraphModalOpen(false)}
        onAddToCart={onAddToCart}
      />
    </div>
  );
}
