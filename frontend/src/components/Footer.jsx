// frontend/src/components/Footer.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowUp,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Truck,
  Sparkles,
  PhoneCall,
  MapPin,
  Mail,
  Send
} from 'lucide-react';
import { FooterInfoModal } from './FooterInfoModal';
import { AuraBrandLogo3D } from './ui';
import { gsap, prefersReducedMotion } from '../lib/gsapStudio';

export default function Footer({
  onAddToast,
  onNavigateTracking,
  onOpenSellerRegistration,
  onNavigateAdmin,
  onNavigateSeller
}) {
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [currency, setCurrency] = useState(() => localStorage.getItem('aura_currency') || 'VND');
  const [supportOpen, setSupportOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [subscribedEmails, setSubscribedEmails] = useState(['test@example.com']);
  const [activeArticle, setActiveArticle] = useState(null);

  const footerRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl || prefersReducedMotion() || hasAnimatedRef.current) return;

    let revealTween = null;

    const playReveal = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const targets = footerEl.querySelectorAll('.footer-reveal');
      if (!targets.length) return;
      revealTween = gsap.fromTo(
        targets,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity'
        }
      );
    };

    if (typeof IntersectionObserver === 'undefined') {
      playReveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          playReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(footerEl);

    return () => {
      observer.disconnect();
      if (revealTween) {
        revealTween.kill();
        gsap.set(footerEl.querySelectorAll('.footer-reveal'), { clearProps: 'transform,opacity' });
      }
    };
  }, []);

  const handleCurrencyChange = (curr) => {
    setCurrency(curr);
    localStorage.setItem('aura_currency', curr);
    window.dispatchEvent(new Event('currency_change'));
    onAddToast?.({ type: 'info', message: `Đã chuyển đổi đơn vị tiền tệ sang ${curr}.` });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (isSubscribing) return;
    const clean = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!clean || !emailRegex.test(clean)) {
      onAddToast?.({ type: 'error', message: 'Vui lòng nhập định dạng email hợp lệ (ví dụ: name@domain.com).' });
      return;
    }

    if (subscribedEmails.includes(clean.toLowerCase())) {
      onAddToast?.({ type: 'warning', message: 'Email này đã đăng ký nhận bản tin trước đó rồi.' });
      return;
    }

    setIsSubscribing(true);
    setTimeout(() => {
      setSubscribedEmails((prev) => [...prev, clean.toLowerCase()]);
      setEmail('');
      setIsSubscribing(false);
      onAddToast?.({
        type: 'success',
        message: 'Đăng ký Aura Privé thành công! Nhận ngay mã giảm 10% [NEW10] cho đơn đầu tiên.'
      });
    }, 280);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const linkClass = 'aura-footer-link';

  return (
    <footer
      ref={footerRef}
      style={{
        position: 'relative',
        zIndex: 10,
        background: 'linear-gradient(180deg, #120E0D 0%, #0B0807 60%, #080605 100%)',
        color: '#F5EFE8',
        marginTop: '72px',
        overflow: 'hidden',
        borderTop: '1px solid rgba(212, 175, 106, 0.28)'
      }}
    >
      {/* Top Champagne Gold Hairline Accent */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: '1px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(232, 207, 160, 0.72) 50%, transparent 100%)',
          pointerEvents: 'none'
        }}
      />

      {/* Ambient Warm Halo */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-140px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(90vw, 880px)',
          height: '260px',
          background: 'radial-gradient(ellipse at center, rgba(212, 175, 106, 0.09) 0%, transparent 72%)',
          pointerEvents: 'none'
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '52px', paddingBottom: '28px' }}>
        {/* ===============================================================
            BAND 1: 4-PILLAR MAISON SERVICE GUARANTEES
           =============================================================== */}
        <div
          className="footer-reveal aura-footer-pillars"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '20px',
            paddingBottom: '40px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          {[
            {
              Icon: Truck,
              title: 'Miễn Phí Vận Chuyển',
              desc: 'Giao hỏa tốc 2H · Freeship đơn từ 199K'
            },
            {
              Icon: ShieldCheck,
              title: '100% Chính Hãng CBMP',
              desc: 'Đầy đủ công bố từ Bộ Y Tế Việt Nam'
            },
            {
              Icon: Sparkles,
              title: 'Cam Kết Hoàn Tiền 200%',
              desc: 'Bảo chứng nguồn gốc tuyệt đối cho người mua'
            },
            {
              Icon: PhoneCall,
              title: 'Concierge 1900 6868',
              desc: '45+ Flagship Store · Tư vấn da liễu 24/7'
            }
          ].map(({ Icon, title, desc }, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                paddingRight: '8px'
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: '1px solid rgba(212, 175, 106, 0.34)',
                  background: 'rgba(212, 175, 106, 0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}
              >
                <Icon size={17} strokeWidth={1.7} style={{ color: '#E5C890' }} />
              </div>
              <div>
                <h5
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#FAF6F1',
                    margin: 0,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em'
                  }}
                >
                  {title}
                </h5>
                <p style={{ fontSize: '12px', color: '#9A8F86', margin: '4px 0 0', lineHeight: 1.45 }}>
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ===============================================================
            BAND 2: EDITORIAL NEWSLETTER STRIP — AURA PRIVÉ CLUB
           =============================================================== */}
        <div
          className="footer-reveal aura-footer-newsletter"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.15fr 1fr',
            gap: '32px',
            alignItems: 'center',
            padding: '40px 0',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '10.5px',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#D4AF6A',
                marginBottom: '8px'
              }}
            >
              Aura Privé Club
            </span>
            <h3
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                fontSize: 'clamp(24px, 2.4vw, 32px)',
                fontWeight: 600,
                color: '#FFFDF9',
                margin: '0 0 6px',
                lineHeight: 1.15,
                letterSpacing: '0.01em'
              }}
            >
              Đặc Quyền Bản Tin Làm Đẹp &amp; Ưu Đãi 10%
            </h3>
            <p style={{ fontSize: '13px', color: '#A3988E', margin: 0, lineHeight: 1.55, maxWidth: '500px' }}>
              Nhận sớm mã ưu đãi thành viên, lịch ra mắt bộ sưu tập giới hạn và cẩm nang phối hợp hoạt chất chuẩn da liễu.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(212, 175, 106, 0.3)',
              borderRadius: '9999px',
              padding: '6px 6px 6px 20px',
              maxWidth: '500px',
              width: '100%',
              marginLeft: 'auto'
            }}
          >
            <Mail size={16} style={{ color: '#A3988E', flexShrink: 0 }} />
            <input
              type="email"
              aria-label="Email đăng ký bản tin Aura Privé"
              placeholder="Nhập địa chỉ email của bạn..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                flex: 1,
                minWidth: 0,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#FAF6F1',
                fontSize: '13px',
                padding: '8px 6px'
              }}
            />
            <button
              type="submit"
              disabled={isSubscribing}
              style={{
                padding: '10px 22px',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #E7C98A 0%, #C59B4B 100%)',
                color: '#120E0B',
                fontSize: '12px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: isSubscribing ? 'wait' : 'pointer',
                opacity: isSubscribing ? 0.7 : 1,
                flexShrink: 0,
                transition: 'transform 160ms ease, filter 160ms ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.filter = 'brightness(1.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.filter = 'brightness(1)'; }}
            >
              <span>{isSubscribing ? 'Đang gửi...' : 'Đăng Ký'}</span>
              <Send size={13} />
            </button>
          </form>
        </div>

        {/* ===============================================================
            BAND 3: ARCHITECTURAL 4-COLUMN NAVIGATION DIRECTORY
           =============================================================== */}
        <div
          className="footer-reveal aura-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr 1fr 1.1fr',
            gap: '44px',
            padding: '44px 0 40px'
          }}
        >
          {/* COLUMN 1: MAISON IDENTITY & CONCIERGE INFO */}
          <div>
            <div style={{ marginBottom: '18px' }}>
              <AuraBrandLogo3D theme="light" className="h-10 w-auto" />
            </div>
            <p style={{ fontSize: '13px', color: '#A3988E', lineHeight: 1.65, margin: '0 0 20px', maxWidth: '310px' }}>
              Điểm đến mỹ phẩm cao cấp chính hãng với trải nghiệm thử màu trực tuyến, tư vấn chăm sóc da chuyên sâu và kiểm duyệt CBMP minh bạch.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12.5px', color: '#B7ABA0' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <MapPin size={14} style={{ color: '#D4AF6A', flexShrink: 0, marginTop: '3px' }} />
                <span>Tầng 12, Aura Beauty Tower, Quận 1, TP. Hồ Chí Minh</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PhoneCall size={14} style={{ color: '#D4AF6A', flexShrink: 0 }} />
                <span>Hotline: <strong style={{ color: '#FAF6F1', fontWeight: 700 }}>1900 6868</strong> (08:00 – 22:00)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={14} style={{ color: '#D4AF6A', flexShrink: 0 }} />
                <span>concierge@aurabeautymall.vn</span>
              </div>
            </div>
            <p style={{ fontSize: '11px', color: '#71675F', margin: '16px 0 0', lineHeight: 1.5 }}>
              GPKD số 0108923482 do Sở KH&amp;ĐT cấp ngày 15/03/2024.
            </p>
          </div>

          {/* COLUMN 2: VỀ AURA BEAUTY MALL */}
          <div>
            <button
              type="button"
              onClick={() => setAboutOpen(!aboutOpen)}
              className="aura-footer-col-head"
            >
              <span>Về Aura Maison</span>
              <span className="mobile-only-toggle" style={{ display: 'none' }}>
                {aboutOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </span>
            </button>
            <ul className={aboutOpen ? 'footer-list-open' : 'footer-list'} style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <li>
                <button type="button" onClick={() => setActiveArticle('gioi-thieu')} className={linkClass}>
                  Giới thiệu sàn Aura Beauty Mall
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('quy-che')} className={linkClass}>
                  Quy chế hoạt động &amp; CBMP Bộ Y Tế
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('cam-ket-200')} className="aura-footer-link aura-footer-link-gold">
                  Cam kết 100% chính hãng (Đền 200%)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('tuyen-dung')} className={linkClass}>
                  Tuyển dụng nhân tài &amp; Hợp tác
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 3: HỖ TRỢ KHÁCH HÀNG */}
          <div>
            <button
              type="button"
              onClick={() => setSupportOpen(!supportOpen)}
              className="aura-footer-col-head"
            >
              <span>Hỗ Trợ Khách Hàng</span>
              <span className="mobile-only-toggle" style={{ display: 'none' }}>
                {supportOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </span>
            </button>
            <ul className={supportOpen ? 'footer-list-open' : 'footer-list'} style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <li>
                <button type="button" onClick={() => setActiveArticle('huong-dan-mua-hang')} className={linkClass}>
                  Hướng dẫn đặt hàng &amp; chọn shade màu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('chinh-sach-doi-tra')} className={linkClass}>
                  Chính sách đổi trả trong 7 ngày
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('van-chuyen-2h')} className={linkClass}>
                  Chính sách vận chuyển siêu tốc 2H
                </button>
              </li>
              <li>
                <button type="button" onClick={onNavigateTracking} className="aura-footer-link aura-footer-link-gold">
                  <span>Tra cứu đơn hàng trực tuyến</span>
                  <ArrowUpRight size={13} style={{ flexShrink: 0 }} />
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('bao-mat-cookie')} className={linkClass}>
                  Chính sách bảo mật &amp; Cookie
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('faq')} className={linkClass}>
                  Câu hỏi thường gặp (FAQ)
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 4: ĐỐI TÁC & CỔNG VẬN HÀNH */}
          <div>
            <button
              type="button"
              onClick={() => setPartnerOpen(!partnerOpen)}
              className="aura-footer-col-head"
            >
              <span>Đối Tác &amp; Gian Hàng</span>
              <span className="mobile-only-toggle" style={{ display: 'none' }}>
                {partnerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </span>
            </button>
            <ul className={partnerOpen ? 'footer-list-open' : 'footer-list'} style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <li>
                <button type="button" onClick={() => setActiveArticle('mo-gian-hang')} className="aura-footer-link aura-footer-link-gold">
                  <span>Đăng ký mở gian hàng Official Mall</span>
                  <ArrowUpRight size={13} style={{ flexShrink: 0 }} />
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('bieu-phi-hoa-hong')} className={linkClass}>
                  Quy định &amp; Biểu phí hoa hồng (10%)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('cam-nang-ban-hang')} className={linkClass}>
                  Cẩm nang bán hàng mỹ phẩm an toàn
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveArticle('api-kho-van')} className={linkClass}>
                  Giải pháp kết nối kho vận đối tác
                </button>
              </li>
            </ul>

            {/* Portal Quick Access Pills */}
            {(onNavigateSeller || onNavigateAdmin) && (
              <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#7D7268' }}>
                  Cổng Vận Hành
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {onNavigateSeller && (
                    <button
                      type="button"
                      onClick={() => onNavigateSeller('overview')}
                      className="aura-footer-portal-btn"
                    >
                      <span>Seller Center</span>
                      <ArrowUpRight size={12} />
                    </button>
                  )}
                  {onNavigateAdmin && (
                    <button
                      type="button"
                      onClick={onNavigateAdmin}
                      className="aura-footer-portal-btn"
                    >
                      <span>Admin Portal</span>
                      <ArrowUpRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===============================================================
            BAND 4: CERTIFICATIONS, PAYMENTS, CURRENCY & BACK TO TOP
           =============================================================== */}
        <div
          className="footer-reveal"
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '24px',
            paddingBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '18px'
          }}
        >
          {/* Certifications + Payment Methods */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setActiveArticle('bo-cong-thuong')}
              style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(52, 211, 153, 0.32)',
                color: '#A7F3D0',
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 650,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <CheckCircle2 size={13} /> Đã Thông Báo Bộ Công Thương
            </button>

            <button
              type="button"
              onClick={() => setActiveArticle('pci-dss')}
              style={{
                background: 'rgba(212, 175, 106, 0.08)',
                border: '1px solid rgba(212, 175, 106, 0.32)',
                color: '#E8CFA0',
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 650,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Lock size={13} /> Bảo Mật PCI-DSS Level 1
            </button>

            <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.1)' }} className="hidden md:block" />

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              {['VISA', 'Mastercard', 'VietQR', 'MoMo', 'COD'].map((method) => (
                <span
                  key={method}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    background: 'rgba(255,255,255,0.03)',
                    color: '#C7BBB0',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.04em'
                  }}
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Currency & Scroll-To-Top */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '9999px',
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.03)'
              }}
            >
              <span style={{ fontSize: '11px', color: '#8E8379' }}>Tiền tệ</span>
              <select
                aria-label="Chọn đơn vị tiền tệ"
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                style={{
                  background: 'transparent',
                  color: '#FAF6F1',
                  border: 'none',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="VND" style={{ background: '#14100E' }}>₫ VND</option>
                <option value="USD" style={{ background: '#14100E' }}>$ USD</option>
              </select>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Quay lên đầu trang"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 13px',
                borderRadius: '9999px',
                border: '1px solid rgba(212, 175, 106, 0.35)',
                background: 'rgba(212, 175, 106, 0.08)',
                color: '#E8CFA0',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 160ms ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(212, 175, 106, 0.2)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(212, 175, 106, 0.08)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span>Đầu trang</span>
              <ArrowUp size={13} />
            </button>
          </div>
        </div>

        {/* ===============================================================
            BAND 5: ARCHITECTURAL MAISON WORDMARK & COPYRIGHT BAR
           =============================================================== */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            paddingTop: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '11.5px',
            color: '#6E645C'
          }}
        >
          <span>© 2026 Aura Beauty Mall. Bảo lưu mọi quyền.</span>
          <span style={{ letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: '10px', color: '#8A7B6C' }}>
            PARISIAN BEAUTY CURATION · OFFICIAL CBMP MARKETPLACE
          </span>
        </div>
      </div>

      {/* Subtle Oversized Editorial Wordmark Silhouette */}
      <div
        aria-hidden="true"
        style={{
          fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
          fontSize: 'clamp(44px, 11vw, 152px)',
          fontWeight: 600,
          letterSpacing: '0.22em',
          textAlign: 'center',
          lineHeight: 0.78,
          color: 'rgba(232, 207, 160, 0.045)',
          userSelect: 'none',
          pointerEvents: 'none',
          paddingBottom: '6px',
          whiteSpace: 'nowrap',
          overflow: 'hidden'
        }}
      >
        AURA MAISON
      </div>

      {/* Footer Info Modal (15 articles preserved 100%) */}
      <FooterInfoModal
        articleSlug={activeArticle}
        onClose={() => setActiveArticle(null)}
        onOpenSellerRegistration={onOpenSellerRegistration}
      />

      <style>{`
        .aura-footer-col-head {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: none;
          border: none;
          padding: 0 0 14px 0;
          margin: 0 0 14px 0;
          border-bottom: 1px solid rgba(212, 175, 106, 0.16);
          color: #FAF6F1;
          font-size: 11.5px;
          font-weight: 750;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          cursor: pointer;
          text-align: left;
        }
        .aura-footer-link {
          background: none;
          border: none;
          padding: 0;
          color: #A3988E;
          font-size: 13px;
          line-height: 1.45;
          text-align: left;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: color 180ms ease, transform 180ms ease;
        }
        .aura-footer-link:hover {
          color: #FFFDF9;
          transform: translateX(3px);
        }
        .aura-footer-link-gold {
          color: #E5C890;
          font-weight: 600;
        }
        .aura-footer-link-gold:hover {
          color: #FFF4DC;
        }
        .aura-footer-portal-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 12px;
          border-radius: 9999px;
          border: 1px solid rgba(212, 175, 106, 0.3);
          background: rgba(255, 255, 255, 0.03);
          color: #E8CFA0;
          font-size: 11.5px;
          font-weight: 650;
          cursor: pointer;
          transition: all 160ms ease;
        }
        .aura-footer-portal-btn:hover {
          background: rgba(212, 175, 106, 0.16);
          border-color: #E5C890;
          color: #FFFDF9;
        }
        @media (max-width: 1024px) {
          .aura-footer-pillars {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .aura-footer-newsletter {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .aura-footer-newsletter form {
            margin-left: 0 !important;
            max-width: 100% !important;
          }
          .aura-footer-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 32px !important;
          }
        }
        @media (max-width: 640px) {
          .aura-footer-pillars {
            grid-template-columns: 1fr !important;
          }
          .aura-footer-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          .mobile-only-toggle {
            display: inline-flex !important;
          }
          .footer-list {
            display: none !important;
          }
          .footer-list-open {
            display: flex !important;
          }
        }
      `}</style>
    </footer>
  );
}
