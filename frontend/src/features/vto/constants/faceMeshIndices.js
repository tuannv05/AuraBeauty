// frontend/src/features/vto/constants/faceMeshIndices.js
/**
 * MediaPipe Face Mesh (478 3D Landmarks) Index Constants
 * Reference: Google MediaPipe Face Mesh Topology
 */

// 1. Viền môi ngoài khép kín (Outer Lip Contour)
export const LIP_OUTER_LOOP = [
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291,
  375, 321, 405, 314, 17, 84, 181, 91, 146
];

// 2. Viền môi trong (Khoang miệng) - Sử dụng quy tắc Canvas 'evenodd' để KHÔNG lem màu vào răng
export const LIP_INNER_LOOP = [
  78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308,
  324, 318, 402, 317, 14, 87, 178, 88, 95
];

// 3. Vùng tâm nhân trung & cánh môi trên (Cupid's Bow)
export const UPPER_LIP_HIGHLIGHTS = [0, 37, 267, 39, 269, 13, 81, 311];

// 4. Vùng đệm bắt sáng môi dưới (Lower Lip Cushion)
export const LOWER_LIP_HIGHLIGHTS = [17, 84, 314, 181, 405];

// 5. Tâm & trục gò má Trái & Phải (Cheek centers & cheekbone drape axes for Blush)
export const CHEEK_CENTERS = { LEFT: 205, RIGHT: 425 };
export const CHEEK_DRAPE_ANCHORS = {
  LEFT: { apple: 50, outer: 123, lower: 205, temple: 116 },
  RIGHT: { apple: 280, outer: 352, lower: 425, temple: 345 }
};

// 6. Bầu mắt Trái & Phải (Eyeshadow — bao phủ trọn bầu mắt trên tới hốc mắt dưới cung mày)
export const EYESHADOW_LEFT = [226, 247, 30, 29, 27, 28, 56, 190, 243, 173, 157, 158, 159, 160, 161, 246];
export const EYESHADOW_RIGHT = [446, 467, 260, 259, 257, 258, 286, 414, 463, 398, 384, 385, 386, 387, 388, 466];

// Hốc mắt mở rộng giải phẫu cho lớp tán phấn mắt tự nhiên có chiều sâu (không lem nhãn cầu)
export const EYESHADOW_LEFT_SOCKET = [
  33, 246, 161, 160, 159, 158, 157, 173, 133,
  190, 56, 65, 52, 53, 46, 124, 226
];
export const EYESHADOW_RIGHT_SOCKET = [
  263, 466, 388, 387, 386, 385, 384, 398, 362,
  414, 286, 295, 282, 283, 276, 353, 446
];

// Các điểm neo bắt sáng bầu mắt & chiều cao hốc mắt
export const EYE_LID_ANCHORS = {
  LEFT: { outer: 33, inner: 133, lashTop: 159, crease: 27, browUnder: 52, wing: 124 },
  RIGHT: { outer: 263, inner: 362, lashTop: 386, crease: 257, browUnder: 282, wing: 353 }
};

// 7. Viền khuôn mặt & vùng loại trừ mắt (Foundation & Blush clip mask)
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
];

export const EYE_LEFT_HOLE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
export const EYE_RIGHT_HOLE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];

// 8. 5 Điểm đo sắc tố da chuẩn ITA (Trán, 2 Gò má, Cằm, Sống mũi)
export const SKIN_SAMPLE_POINTS = [10, 151, 118, 347, 199];
