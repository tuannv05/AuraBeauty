import React, { useRef, useState } from 'react';
import { Package, Loader2, Plus, Sparkles, ShieldCheck, Search } from 'lucide-react';
import { SellerProductSynergyGraph } from '../graphify';
import { managementRequest, useManagementQuery } from '../catalog/managementApi';
import { SellerStockEditor } from './SellerStockEditor';

export function ProductManagementViews({ subTab = 'all', user, currentShop, onAddToast, onNavigateSubTab }) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const list = useManagementQuery(user, subTab === 'all' ? '/products/seller/' + currentShop.id : null);
  const products = list.data || [];
  const [stockProduct, setStockProduct] = useState(null);
  const [actionError, setActionError] = useState('');
  const [savedDraft, setSavedDraft] = useState(null);
  const requestKey = useRef(null);

  // Add Product Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Serum',
    categoryPath: 'SKINCARE SERUM HYDRATING_SERUM',
    registrationNumber: '',
    inciSummary: '',
    price: '',
    image: '',
    vtoSupported: false,
    vtoCategory: 'LIPSTICK',
    vtoHex: '#D9384E',
    vtoFinish: 'MATTE',
    vtoOpacity: 0.85
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitDraft(id) {
    return managementRequest(user, '/products/' + encodeURIComponent(id) + '/submit', {
      method: 'PUT', headers: { 'X-Shop-Id': currentShop.id }
    });
  }

  async function handleSubmitNewProduct(e) {
    e.preventDefault();
    if (isSubmitting) return;
    const draftOnly = e.nativeEvent.submitter?.value === 'draft';
    setIsSubmitting(true);
    setActionError('');
    try {
      let draft = savedDraft;
      if (!draft) {
        if (!requestKey.current) requestKey.current = crypto.randomUUID();
        const shade = { shadeName: formData.name.trim(), hexColor: formData.vtoHex, finishType: formData.vtoFinish, opacity: Number(formData.vtoOpacity), bestUndertone: 'ALL' };
        draft = await managementRequest(user, '/products', {
          method: 'POST', headers: { 'Idempotency-Key': requestKey.current },
          body: JSON.stringify({
            shopId: currentShop.id, name: formData.name.trim(), brand: currentShop.name, category: formData.category,
            categoryPath: formData.categoryPath.trim().split(/\s+/), registrationNo: formData.registrationNumber.trim(),
            ingredients: formData.inciSummary.split(',').map(n => n.trim()).filter(Boolean).map(inciName => ({ inciName })),
            variants: [{ name: formData.vtoSupported ? shade.shadeName : 'Tiêu chuẩn', price: Number(formData.price) }],
            images: formData.image.trim() ? [formData.image.trim()] : [],
            vtoConfig: formData.vtoSupported ? { supported: true, category: formData.vtoCategory, shades: [shade] } : null
          })
        });
        setSavedDraft(draft);
      }
      if (!draftOnly) await submitDraft(draft.id);
      onAddToast?.({ type: 'success', message: draftOnly ? 'Đã lưu bản nháp.' : 'Đã gửi sản phẩm lên hàng chờ duyệt.' });
      requestKey.current = null;
      setSavedDraft(null);
      setFormData(prev => ({ ...prev, name: '', registrationNumber: '', inciSummary: '', price: '', image: '' }));
      list.reload();
      onNavigateSubTab?.('all');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function sendExistingDraft(id) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setActionError('');
    try {
      await submitDraft(id);
      list.reload();
      onAddToast?.({ type: 'success', message: 'Đã gửi sản phẩm lên hàng chờ duyệt.' });
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!(p.name || '').toLowerCase().includes(q) && !(p.registrationNo || '').toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // =========================================================================
  // SUBTAB: products/all (TẤT CẢ SẢN PHẨM & QUẢN LÝ LÔ)
  // =========================================================================
  if (subTab === 'all') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Package className="text-pink-600" size={24} />
              Sản phẩm của gian hàng
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Theo dõi trạng thái kiểm duyệt và nhập tồn cho SKU đã xuất bản.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onNavigateSubTab?.('add')}
              className="px-4 py-2.5 text-xs font-bold text-white bg-pink-600 bg-gradient-to-r from-pink-600 to-rose-600 rounded-xl shadow-sm hover:opacity-95 transition flex items-center gap-1.5"
            >
              <Plus size={16} /> + Thêm Sản Phẩm Mới
            </button>
          </div>
        </div>

        {/* Quick Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'ALL', label: 'Tất cả' },
              { id: 'PUBLISHED', label: 'Đang hoạt động' },
              { id: 'DRAFT', label: 'Bản nháp' },
              { id: 'SUBMITTED', label: 'Chờ duyệt CBMP' },
              { id: 'REJECTED', label: 'Đã từ chối' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  filterStatus === st.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Tìm theo tên sản phẩm, số CBMP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
        </div>

        <button type="button" className="btn-pill-soft" onClick={list.reload} disabled={list.loading}>Làm mới danh sách</button>
        {actionError && <p role="alert">{actionError}</p>}
        {stockProduct && <SellerStockEditor key={stockProduct.id} user={user} product={stockProduct} onClose={() => setStockProduct(null)} />}
        {list.loading ? <p role="status">Đang tải sản phẩm…</p> : list.error ? (
          <p role="alert">{list.error} <button onClick={list.reload}>Thử lại</button></p>
        ) : filteredProducts.length === 0 ? (
          <p>Chưa có sản phẩm phù hợp. <button onClick={() => onNavigateSubTab?.('add')}>Thêm sản phẩm</button></p>
        ) : <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full text-left text-xs"><thead><tr>
            <th className="p-3">Sản phẩm</th><th>Giá bán</th><th>Trạng thái</th><th>Thao tác</th>
          </tr></thead><tbody>
            {filteredProducts.map(p => <tr key={p.id} className="border-t">
              <td className="p-3"><strong>{p.name}</strong><div>{p.registrationNo}</div></td>
              <td>{p.variants?.[0]?.price != null ? Number(p.variants[0].price).toLocaleString('vi-VN') + ' ₫' : '—'}</td>
              <td>{{ DRAFT: 'Bản nháp', SUBMITTED: 'Chờ duyệt', PUBLISHED: 'Đã xuất bản', REJECTED: 'Đã từ chối' }[p.status] || p.status}
                {p.rejectionReason && <p>{p.rejectionReason}</p>}</td>
              <td>{p.status === 'DRAFT' && <button disabled={isSubmitting} onClick={() => sendExistingDraft(p.id)}>{isSubmitting && <Loader2 size={12} className="inline animate-spin" />} Gửi duyệt</button>}
                {p.status === 'PUBLISHED' && <button onClick={() => setStockProduct(p)}>Nhập tồn kho</button>}</td>
            </tr>)}
          </tbody></table>
        </div>}
      </div>
    );
  }

  // =========================================================================
  // SUBTAB: products/add (THÊM SẢN PHẨM & CẤU HÌNH VTO AR)
  // =========================================================================
  if (subTab === 'add') {
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Plus className="text-pink-600" size={24} />
              Đăng Sản Phẩm Mới Chuẩn Official Mall
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Điền thông tin pháp lý CBMP, danh pháp INCI và thiết lập bảng thử màu trực tuyến.
            </p>
          </div>
          <button
            onClick={() => onNavigateSubTab?.('all')}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            ← Quay lại danh sách
          </button>
        </div>

        <form onSubmit={handleSubmitNewProduct} onChange={() => { requestKey.current = null; }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột 1 & 2: Thông tin cơ bản & Pháp lý */}
          <fieldset disabled={isSubmitting || Boolean(savedDraft)} className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                1. Thông Tin Cơ Bản &amp; Danh Mục Phân Cấp
              </h3>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Tên Sản Phẩm *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Son Kem Lì Kháng Nước Mịn Môi Aura Velvet Tint 5g"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Danh Mục Mỹ Phẩm</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
                  >
                    <option value="Son môi">Son môi (Lipstick)</option>
                    <option value="Serum">Serum &amp; Tinh chất</option>
                    <option value="Kem dưỡng ẩm">Kem dưỡng ẩm (Moisturizer)</option>
                    <option value="Kem chống nắng">Kem chống nắng (Sunscreen)</option>
                    <option value="Phấn má">Phấn má hồng (Blush)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category Path (51 Sub-menu)</label>
                  <input
                    type="text"
                    value={formData.categoryPath}
                    onChange={(e) => setFormData({ ...formData, categoryPath: e.target.value })}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-slate-50 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Giá Bán Niêm Yết (VND) *</label>
                  <input
                    type="number"
                    required
                    min="1" step="1" max="9007199254740991" placeholder="350000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <p className="text-xs text-slate-600">SKU mới có tồn kho ban đầu bằng 0. Bạn có thể nhập tồn sau khi sản phẩm được duyệt.</p>
                </div>
              </div>
            </div>

            {/* Khối Pháp lý CBMP & INCI */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                <ShieldCheck className="text-emerald-600" size={18} />
                2. Hồ Sơ Pháp Lý CBMP &amp; Bảng Thành Phần INCI
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Số Công Bố Mỹ Phẩm (CBMP) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: 19825/24/CBMP-QLD"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Bắt buộc theo Nghị định 93/2016/NĐ-CP</span>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Ảnh sản phẩm (URL hoặc /products/...)</label>
                  <input value={formData.image} pattern="(https?://.+|/products/.+)" onChange={e => setFormData({ ...formData, image: e.target.value })} className="w-full p-2.5 text-xs border rounded" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Bảng Thành Phần Chuẩn Quốc Tế INCI (Cách nhau bằng dấu phẩy)
                </label>
                <textarea
                  rows={3}
                  placeholder="Water, Niacinamide, Glycerin, Panthenol, Camellia Sinensis Leaf Extract..."
                  value={formData.inciSummary}
                  onChange={(e) => setFormData({ ...formData, inciSummary: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
                
              </div>
            </div>
          </fieldset>

          {/* Cột 3: Cấu hình AR Virtual Try-On */}
          <div className="space-y-6">
            <fieldset disabled={isSubmitting || Boolean(savedDraft)} className="bg-white p-5 rounded-2xl border border-pink-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-pink-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="text-pink-600" size={17} />
                  3. Cấu Hình Bảng Thử Màu Trực Tuyến
                </h3>
                <input
                  type="checkbox"
                  checked={formData.vtoSupported}
                  onChange={(e) => setFormData({ ...formData, vtoSupported: e.target.checked })}
                  className="rounded text-pink-600 focus:ring-pink-500 w-4 h-4 cursor-pointer"
                />
              </div>

              {formData.vtoSupported ? (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Vùng Trang Điểm Thử Nghiệm</label>
                    <select
                      value={formData.vtoCategory}
                      onChange={(e) => setFormData({ ...formData, vtoCategory: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="LIPSTICK">💄 Son Môi (Lipstick)</option>
                      <option value="BLUSH">🌸 Phấn Má Hồng (Blush)</option>
                      <option value="FOUNDATION">🧴 Kem Nền (Foundation)</option>
                      <option value="EYESHADOW">✨ Phấn Mắt (Eyeshadow)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Chọn Mã Màu (HEX)</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={formData.vtoHex}
                        onChange={(e) => setFormData({ ...formData, vtoHex: e.target.value })}
                        className="w-10 h-10 rounded-xl cursor-pointer border border-slate-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={formData.vtoHex}
                        onChange={(e) => setFormData({ ...formData, vtoHex: e.target.value })}
                        className="flex-1 p-2 rounded-lg border border-slate-300 font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Chất Son / Hiệu Ứng Bề Mặt</label>
                    <select
                      value={formData.vtoFinish}
                      onChange={(e) => setFormData({ ...formData, vtoFinish: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="MATTE">Lì Mịn (Matte - Khô ráo, không bóng)</option>
                      <option value="GLOSSY">Bóng Căng Mọng (Glossy - Ánh sáng cao)</option>
                      <option value="VELVET">Nhung Mịn (Velvet - Mờ ảo tự nhiên)</option>
                      <option value="SHIMMER">Nhũ Lấp Lánh (Shimmer)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>Độ Đậm Sắc Độ (Opacity)</span>
                      <span>{Math.round(formData.vtoOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.3"
                      max="1.0"
                      step="0.05"
                      value={formData.vtoOpacity}
                      onChange={(e) => setFormData({ ...formData, vtoOpacity: parseFloat(e.target.value) })}
                      className="w-full accent-pink-600"
                    />
                  </div>

                  {/* Khung xem trước màu son AR */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block mb-1 font-bold">MẪU HIỂN THỊ MÀU LÊN MÔI:</span>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-14 h-8 rounded-full shadow-inner border border-white"
                        style={{ backgroundColor: formData.vtoHex, opacity: formData.vtoOpacity }}
                      />
                      <div className="text-[11px] text-slate-600">
                        <div>Chất: <strong>{formData.vtoFinish}</strong></div>
                        <div>Mã: <strong>{formData.vtoHex}</strong></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400">
                  Sản phẩm này chưa bật tính năng thử màu trực tuyến.
                </div>
              )}
            </fieldset>

            {actionError && <p role="alert">{actionError} {savedDraft && 'Bản nháp đã lưu. Bấm gửi duyệt để thử lại.'}</p>}
            <button type="submit" value="draft" disabled={isSubmitting} className="btn-pill-soft">
              {isSubmitting && <Loader2 size={14} className="inline animate-spin" />} Lưu bản nháp
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 text-xs font-bold text-white bg-pink-600 bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-95 rounded-2xl shadow-md transition disabled:opacity-50"
            >
              {isSubmitting && <Loader2 size={14} className="inline animate-spin" />} {isSubmitting ? 'Đang gửi hồ sơ lên Admin...' : '🚀 Hoàn Tất & Gửi Duyệt Sản Phẩm'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // SUBTAB: products/standard (SẢN PHẨM TIÊU CHUẨN AURA MALL)
  // =========================================================================
  if (subTab === 'standard') {
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="text-emerald-600" size={24} />
            Bộ Tiêu Chuẩn Sản Phẩm Official Mall
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Đánh giá chất lượng đăng tải sản phẩm để giữ vững danh hiệu Official Mall &amp; ưu tiên thuật toán tìm kiếm.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Ảnh Sản Phẩm 1:1 Đạt Chuẩn', status: '100% Đạt', desc: 'Ảnh nền trắng hoặc editorial cao cấp, độ phân giải tối thiểu 800x800px.' },
            { title: 'Hiệu Lực Giấy Phép CBMP', status: 'Đã Xác Thực', desc: 'Toàn bộ SKU đều có mã CBMP do Cục Quản Lý Dược cấp còn hiệu lực.' },
            { title: 'Đầy Đủ 8 Phân Hệ Facet Search', status: 'Đạt Chuẩn', desc: 'Có đầy đủ loại da phù hợp, texture, dung tích, xuất xứ và chứng chỉ an toàn.' },
            { title: 'Tỷ Lệ Tồn Kho Khả Dụng', status: '99.4%', desc: 'Hạn chế tối đa tình trạng hủy đơn do hết hàng bất ngờ.' }
          ].map((item, idx) => (
            <div key={idx} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  ✓ {item.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUBTAB: products/ai-optimizer (CÔNG CỤ TỐI ƯU AI & GRAPHIFY SYNERGY)
  // =========================================================================
  if (subTab === 'ai-optimizer') {
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="text-pink-600" size={24} />
              Công Cụ Gợi Ý Combo &amp; Tối Ưu Hoạt Chất
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Tự động phân tích hoạt chất bổ trợ để tạo combo Mua Kèm Deal Sốc tăng giá trị đơn hàng.
            </p>
          </div>
        </div>

        {/* Nhúng trực tiếp SellerProductSynergyGraph */}
        <SellerProductSynergyGraph onAddToast={onAddToast} />
      </div>
    );
  }

  return null;
}
