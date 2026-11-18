/**
 * 🏛️ BRAND UTILITIES & AUTHORIZED PARTNER REGISTRY
 * Zero-breakage brand normalization and official partner profiles.
 */

export function normalizeBrandKey(b) {
  if (!b || typeof b !== 'string') return '';
  const s = b.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (s === 'maccosmetics' || s === 'mac') return 'mac';
  if (s === 'larocheposay' || s === 'laroche') return 'larocheposay';
  if (s === 'paulaschoice' || s === 'paula') return 'paulaschoice';
  if (s === 'somebymi' || s === 'someby') return 'somebymi';
  if (s === 'bbw' || s === 'bathandbodyworks' || s === 'bathbodyworks') return 'bathandbodyworks';
  if (s === 'vs' || s === 'victoriassecret' || s === 'victoriasecret') return 'victoriassecret';
  if (s === 'dhc') return 'dhc';
  if (s === 'skii' || s === 'sk2') return 'skii';
  if (s === 'kiehls' || s === 'kiehl') return 'kiehls';
  return s;
}

export function isSameBrand(b1, b2) {
  const k1 = normalizeBrandKey(b1);
  const k2 = normalizeBrandKey(b2);
  if (!k1 || !k2) return false;
  return k1 === k2;
}

export const AUTHORIZED_PARTNERS = [
  { label: 'INNISFREE', brand: 'Innisfree', country: 'Hàn Quốc' },
  { label: 'LA ROCHE-POSAY', brand: 'La Roche-Posay', country: 'Pháp' },
  { label: 'COSRX', brand: 'Cosrx', country: 'Hàn Quốc' },
  { label: 'CERAVE', brand: 'CeraVe', country: 'Mỹ' },
  { label: "KIEHL'S", brand: "Kiehl's", country: 'Mỹ' },
  { label: 'LANEIGE', brand: 'Laneige', country: 'Hàn Quốc' },
  { label: 'THE ORDINARY', brand: 'The Ordinary', country: 'Canada' },
  { label: 'ANESSA', brand: 'Anessa', country: 'Nhật Bản' },
  { label: 'ROMAND', brand: 'Romand', country: 'Hàn Quốc' },
  { label: 'MAC COSMETICS', brand: 'MAC', country: 'Mỹ' },
  { label: 'SK-II', brand: 'SK-II', country: 'Nhật Bản' },
  { label: 'SHISEIDO', brand: 'Shiseido', country: 'Nhật Bản' }
];

export const BRAND_PROFILES = {
  'Innisfree': {
    name: 'Innisfree Official Store',
    tagline: 'Mỹ phẩm thiên nhiên tinh khiết từ hòn đảo ngọc Jeju Hàn Quốc',
    rating: 4.9,
    reviewsCount: '124.5k',
    responseRate: '99% (trong vài phút)',
    founded: 'Hàn Quốc - Thành lập 2000',
    license: 'Số GPKD: 0312891920 do Sở KH&ĐT cấp',
    cert: 'Giấy chứng nhận phân phối độc quyền chính hãng Amorepacific',
    banner: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&auto=format&fit=crop&q=80'
  },
  'La Roche-Posay': {
    name: 'La Roche-Posay Laboratoire Dermatologique',
    tagline: 'Dược mỹ phẩm hàng đầu được hơn 90.000 chuyên gia da liễu toàn cầu khuyên dùng',
    rating: 4.95,
    reviewsCount: '340.2k',
    responseRate: '100%',
    founded: 'Pháp - Nước khoáng nhiệt làm dịu da',
    license: 'Số GPKD: 0102345678 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính hãng L\'Oréal Dược Mỹ Phẩm',
    banner: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=150&auto=format&fit=crop&q=80'
  },
  'Cosrx': {
    name: 'Cosrx Vietnam Official Mall',
    tagline: 'Chăm sóc da khoa học chuyên sâu cho da mụn và nhạy cảm',
    rating: 4.9,
    reviewsCount: '89.2k',
    responseRate: '98%',
    founded: 'Hàn Quốc - Đạt chuẩn Dược mỹ phẩm',
    license: 'Số GPKD: 0314567891 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận ủy quyền phân phối chính thức COSRX Korea',
    banner: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=150&auto=format&fit=crop&q=80'
  },
  'CeraVe': {
    name: 'CeraVe Skincare Official Mall',
    tagline: 'Phục hồi & bảo vệ hàng rào da tự nhiên với 3 Ceramides thiết yếu',
    rating: 4.9,
    reviewsCount: '210.4k',
    responseRate: '99%',
    founded: 'Hoa Kỳ - Được các bác sĩ da liễu khuyên dùng số 1',
    license: 'Số GPKD: 0102345678 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính thức L\'Oréal Vietnam',
    banner: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&auto=format&fit=crop&q=80'
  },
  "Kiehl's": {
    name: "Kiehl's Since 1851 Official Store",
    tagline: 'Dược mỹ phẩm cao cấp từ New York với chiết xuất thực vật thiên nhiên tinh túy',
    rating: 4.94,
    reviewsCount: '98.5k',
    responseRate: '99%',
    founded: 'Hoa Kỳ - Di sản bào chế thảo dược từ 1851',
    license: 'Số GPKD: 0101982736 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính hãng L\'Oréal Luxe Division',
    banner: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=150&auto=format&fit=crop&q=80'
  },
  'Laneige': {
    name: 'Laneige Korea Official Mall',
    tagline: 'Đánh thức vẻ đẹp sáng trong, căng mọng với công nghệ Water Science độc quyền',
    rating: 4.92,
    reviewsCount: '142.0k',
    responseRate: '99%',
    founded: 'Hàn Quốc - Thuộc tập đoàn Amorepacific',
    license: 'Số GPKD: 0312891920 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối độc quyền chính thức Laneige Amorepacific',
    banner: 'https://images.unsplash.com/photo-1512290900672-1f48740c21fe?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1608248597359-2e65c58971f1?w=150&auto=format&fit=crop&q=80'
  },
  'The Ordinary': {
    name: 'The Ordinary Official Store',
    tagline: 'Mỹ phẩm lâm sàng với sự chính trực - Hoạt chất nồng độ cao khoa học',
    rating: 4.89,
    reviewsCount: '190.2k',
    responseRate: '98%',
    founded: 'Canada - Thuộc tập đoàn DECIEM / Estée Lauder Companies',
    license: 'Số GPKD: 0108928374 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối sản phẩm chính hãng DECIEM Canada',
    banner: 'https://images.unsplash.com/photo-1608248597359-2e65c58971f1?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=150&auto=format&fit=crop&q=80'
  },
  'Anessa': {
    name: 'Anessa Japan Official Store',
    tagline: 'Chống nắng số 1 Nhật Bản 21 năm liên tiếp - Công nghệ Auto Booster độc quyền',
    rating: 4.95,
    reviewsCount: '165.8k',
    responseRate: '100%',
    founded: 'Nhật Bản - Thuộc tập đoàn Shiseido',
    license: 'Số GPKD: 0300891234 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận ủy quyền phân phối chính hãng Shiseido Cosmetics Vietnam',
    banner: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=150&auto=format&fit=crop&q=80'
  },
  'Romand': {
    name: 'Rom&nd Vietnam Official Mall',
    tagline: 'Thương hiệu trang điểm thời thượng dẫn đầu xu hướng Gen Z Châu Á',
    rating: 4.91,
    reviewsCount: '230.1k',
    responseRate: '99%',
    founded: 'Hàn Quốc - Thương hiệu K-Beauty Makeup',
    license: 'Số GPKD: 0316789123 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối độc quyền chính thức Romand iFamily SC',
    banner: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=150&auto=format&fit=crop&q=80'
  },
  'MAC': {
    name: 'M·A·C Cosmetics Official Store',
    tagline: 'Thương hiệu trang điểm chuyên nghiệp hàng đầu thế giới từ New York',
    rating: 4.96,
    reviewsCount: '310.5k',
    responseRate: '100%',
    founded: 'Mỹ / Canada - Estée Lauder Companies',
    license: 'Số GPKD: 0100876543 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính thức M·A·C Estée Lauder Vietnam',
    banner: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=150&auto=format&fit=crop&q=80'
  },
  'SK-II': {
    name: 'SK-II Japan Flagship Store',
    tagline: 'Phép màu tinh chất Pitera độc quyền - Biến đổi làn da sáng trong như pha lê',
    rating: 4.97,
    reviewsCount: '85.4k',
    responseRate: '100%',
    founded: 'Nhật Bản - Thuộc tập đoàn Procter & Gamble (P&G)',
    license: 'Số GPKD: 0100123987 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính ngạch ủy quyền SK-II Japan',
    banner: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150&auto=format&fit=crop&q=80'
  },
  'Shiseido': {
    name: 'Shiseido Ginza Tokyo Official Store',
    tagline: 'Đỉnh cao nghệ thuật làm đẹp & khoa học làn da Nhật Bản hơn 150 năm di sản',
    rating: 4.95,
    reviewsCount: '175.2k',
    responseRate: '99%',
    founded: 'Nhật Bản - Thành lập tại Ginza Tokyo năm 1872',
    license: 'Số GPKD: 0300891234 do Sở KH&ĐT cấp',
    cert: 'Chứng nhận phân phối chính hãng Shiseido Cosmetics Vietnam',
    banner: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=1200&auto=format&fit=crop&q=80',
    logo: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=150&auto=format&fit=crop&q=80'
  }
};
