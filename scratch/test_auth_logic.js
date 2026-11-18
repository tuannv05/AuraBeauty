// Node test script to verify authentication logic and scenarios
import { apiLogin, apiRegister, DEFAULT_SYSTEM_ACCOUNTS, getRegisteredAccounts } from '../frontend/src/api.js';

// Polyfill window and localStorage for node environment
const storage = {};
global.window = {};
global.localStorage = {
  getItem: (key) => storage[key] || null,
  setItem: (key, val) => { storage[key] = String(val); },
  removeItem: (key) => { delete storage[key]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
};

async function runTests() {
  console.log('--- BẮT ĐẦU KIỂM THỬ XÁC THỰC VÀ RBAC ---');
  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`✗ [FAIL] ${message}`);
    }
  }

  // Test 1: Empty credentials rejection
  try {
    await apiLogin('', '');
    assert(false, 'T1: Phải chặn thông tin rỗng');
  } catch (e) {
    assert(e.message.includes('Vui lòng nhập Email'), 'T1: Chặn thông tin đăng nhập rỗng đúng cách');
  }

  // Test 2: Non-existent account
  try {
    await apiLogin('khongtontai@gmail.com', '12345678');
    assert(false, 'T2: Phải báo tài khoản không tồn tại');
  } catch (e) {
    assert(e.message.includes('không tồn tại'), 'T2: Báo lỗi tài khoản không tồn tại chính xác');
  }

  // Test 3: Wrong password
  try {
    await apiLogin('buyer@cosmetics.com', 'sai_mat_khau');
    assert(false, 'T3: Phải chặn mật khẩu sai');
  } catch (e) {
    assert(e.message.includes('Mật khẩu không chính xác'), 'T3: Báo lỗi mật khẩu không chính xác');
  }

  // Test 4: Default Buyer login with password
  try {
    const buyer = await apiLogin('buyer@cosmetics.com', 'buyer123456');
    assert(buyer.role === 'BUYER' && buyer.email === 'buyer@cosmetics.com', 'T4: Đăng nhập Khách Mua thành công với role BUYER');
  } catch (e) {
    assert(false, `T4: Lỗi đăng nhập Buyer: ${e.message}`);
  }

  // Test 5: Default Buyer login with fallback demo password 123456
  try {
    const buyerDemo = await apiLogin('buyer@cosmetics.com', '123456');
    assert(buyerDemo.role === 'BUYER', 'T5: Đăng nhập Buyer với mật khẩu dự phòng 123456 thành công');
  } catch (e) {
    assert(false, `T5: Lỗi đăng nhập Buyer demo: ${e.message}`);
  }

  // Test 6: Default Seller login
  try {
    const seller = await apiLogin('seller@cosmetics.com', 'seller123456');
    assert(seller.role === 'SELLER' && seller.shopId != null, 'T6: Đăng nhập Người Bán thành công với role SELLER & shopId');
  } catch (e) {
    assert(false, `T6: Lỗi đăng nhập Seller: ${e.message}`);
  }

  // Test 7: Default Admin login
  try {
    const admin = await apiLogin('admin@cosmetics.com', 'admin123456');
    assert(admin.role === 'ADMIN', 'T7: Đăng nhập Quản Trị Viên thành công với role ADMIN');
  } catch (e) {
    assert(false, `T7: Lỗi đăng nhập Admin: ${e.message}`);
  }

  // Test 8: Register validation - password too short
  try {
    await apiRegister({
      fullName: 'Test Short Pwd',
      email: 'short@gmail.com',
      password: '123'
    });
    assert(false, 'T8: Phải chặn mật khẩu < 8 ký tự');
  } catch (e) {
    assert(e.message.includes('tối thiểu 8 ký tự'), 'T8: Chặn mật khẩu ngắn < 8 ký tự');
  }

  // Test 9: Register validation - duplicate email
  try {
    await apiRegister({
      fullName: 'Trùng Buyer',
      email: 'buyer@cosmetics.com',
      password: 'newpassword123'
    });
    assert(false, 'T9: Phải chặn email trùng');
  } catch (e) {
    assert(e.message.includes('Email này đã được sử dụng'), 'T9: Chặn email đã tồn tại');
  }

  // Test 10: Successful Registration as Buyer & Immediate Login
  try {
    const newBuyer = await apiRegister({
      fullName: 'Nguyễn Văn Mới',
      email: 'nguyenvanmoi@gmail.com',
      phone: '0988776655',
      password: 'password888',
      role: 'BUYER'
    });
    assert(newBuyer.email === 'nguyenvanmoi@gmail.com' && newBuyer.role === 'BUYER', 'T10a: Đăng ký tài khoản người mua mới thành công');

    const loggedIn = await apiLogin('nguyenvanmoi@gmail.com', 'password888');
    assert(loggedIn.fullName === 'Nguyễn Văn Mới' && loggedIn.role === 'BUYER', 'T10b: Đăng nhập lại ngay bằng tài khoản vừa đăng ký thành công');
  } catch (e) {
    assert(false, `T10: Lỗi đăng ký / đăng nhập tài khoản mới: ${e.message}`);
  }

  // Test 11: Successful Registration as Seller
  try {
    const newSeller = await apiRegister({
      fullName: 'Trần Thị Shop',
      email: 'tranthishop@gmail.com',
      phone: '0911223344',
      password: 'shopsecret999',
      role: 'SELLER',
      shopName: 'Aura Premium Boutique',
      taxCode: '0312345678',
      shopAddress: '123 Lê Duẩn, Q1, TP.HCM'
    });
    assert(newSeller.role === 'SELLER' && newSeller.shopName === 'Aura Premium Boutique', 'T11a: Đăng ký đối tác bán hàng thành công');

    const sellerLogin = await apiLogin('tranthishop@gmail.com', 'shopsecret999');
    assert(sellerLogin.role === 'SELLER' && sellerLogin.shopName === 'Aura Premium Boutique', 'T11b: Đăng nhập gian hàng bán lẻ thành công');
  } catch (e) {
    assert(false, `T11: Lỗi đăng ký seller: ${e.message}`);
  }

  console.log(`\n--- KẾT QUẢ: ${passed}/${total} TIÊU CHÍ ĐẠT (${Math.round(passed/total*100)}%) ---`);
  if (passed === total) {
    console.log('✓ TOÀN BỘ CÁC LUỒNG XÁC THỰC VÀ PHÂN QUYỀN RBAC ĐÃ HOÀN TẤT CHUẨN XÁC 100%!');
  } else {
    process.exit(1);
  }
}

runTests();
