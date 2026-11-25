# Bộ Công Cụ Motion Design & 3D Chuẩn Studio (GSAP + Three.js + Framer Motion + Lenis)

Tài liệu phân tích và hướng dẫn tái sử dụng ngay cho dự án **Aura Beauty Mall** và các dự án Web/React tiếp theo.

---

## 1. Đánh Giá 3 Liên Kết GitHub

| Nguồn | Bản chất | Giấy phép | Đánh giá & Khuyến nghị | Trạng thái trong dự án |
| :--- | :--- | :--- | :--- | :--- |
| **[greensock/gsap](https://github.com/greensock/gsap)** | Engine Timeline, ScrollTrigger, SplitText, MorphSVG, Flip | Miễn phí 100% cho thương mại (kể cả toàn bộ plugin Club cũ từ Webflow) | **Rất phù hợp** — tiêu chuẩn vàng cho intro điện ảnh, chữ SplitText, cuộn đồng bộ 3D và SVG morph | **Đã cài mới**: `gsap@^3.15.1` + `@gsap/react@^2.1.2` |
| **[mrdoob/three.js](https://github.com/mrdoob/three.js)** | Engine đồ họa 3D WebGL / WebGPU | MIT (Miễn phí hoàn toàn) | **Rất phù hợp** — dựng sản phẩm 3D xoay 360°, shader, ánh sáng PBR | **Đã có sẵn**: `three@^0.187.0` (đang dùng ở `HeroLipstick3DViewer.jsx`) |
| **[topics/motion-design](https://github.com/topics/motion-design)** | Trang danh mục chủ đề (1.000+ repo), **không phải 1 thư viện cài đặt** | Khác nhau theo từng repo | **Chỉ dùng để tham khảo** — không cài trực tiếp; các tinh hoa của topic này đã có đủ qua `GSAP` + `Three.js` + `Framer Motion` + `Lenis` | N/A (Tham khảo ý tưởng) |

---

## 2. Phân Vai Rõ Ràng (Không Xung Đột, Không Trùng Lặp)

1. **Framer Motion (`framer-motion`)**: Dùng cho tương tác UI theo React State (`layoutId` cho tab pill, `AnimatePresence` cho Modal/Drawer, nút bấm đàn hồi).
2. **GSAP (`gsap` + `@gsap/react`)**: Dùng cho **Timeline điện ảnh phức tạp**, **ScrollTrigger** (pin section, scrub theo cuộn trang), **SplitText** (chữ chạy từng dòng/ký tự mượt), **Flip** (chuyển bố cục), và **điều khiển camera/vật thể Three.js theo cuộn trang**.
3. **Three.js (`three`)**: Dùng cho **Canvas 3D WebGL** (sản phẩm 3D, hạt ánh sáng, shader chất liệu kính/kim loại).
4. **Lenis (`lenis`)**: Làm mượt quán tính cuộn trang, đồng bộ trực tiếp với GSAP qua `syncLenisWithGsap(lenis)`.

---

## 3. Lệnh Cài Đặt Nhanh Cho Các Dự Án Sau Này

```bash
# Bộ Motion & 3D toàn diện cho React + Vite / Next.js
npm install gsap @gsap/react three framer-motion lenis
```

*(Tùy chọn nâng cao nếu dự án sau làm 3D phức tạp theo kiểu JSX React: cài thêm `@react-three/fiber` và `@react-three/drei` đúng phiên bản tương thích React 18 hoặc 19.)*

---

## 4. Cách Dùng Ngay Trong Dự Án Này

Import trực tiếp từ module chuẩn [gsapStudio.js](file:///d:/A_javaFW/WebBanMP/frontend/src/lib/gsapStudio.js):

```jsx
import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, animateSplitHeadline } from '../lib/gsapStudio';

export function LuxurySection() {
  const scopeRef = useRef(null);

  useGSAP(() => {
    animateSplitHeadline('.hero-title', { stagger: 0.04, y: 28 });

    gsap.from('.bento-item', {
      y: 36,
      opacity: 0,
      stagger: 0.1,
      scrollTrigger: { trigger: scopeRef.current, start: 'top 80%' }
    });
  }, { scope: scopeRef });

  return <section ref={scopeRef}>...</section>;
}
```
