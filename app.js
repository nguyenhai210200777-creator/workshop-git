// Main SPA Application Controller - Online Hotel Booking System

import { db, addLog } from './db.js';

// Global state tracking
const state = {
  currentUser: null,
  activeSection: 'home',
  selectedRoomType: null, // For room details page
  bookingEstimate: null, // Holds checkout cost details
  activeStaffBooking: null, // For staff modal operation
  revenueChart: null,
  servicesChart: null
};

// Application initial setup
document.addEventListener('DOMContentLoaded', () => {
  // Check session persistence
  const savedUser = sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser');
  if (savedUser) {
    state.currentUser = JSON.parse(savedUser);
  }
  
  // Theme management
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeToggleIcon(savedTheme);

  // Setup UI event listeners
  setupThemeToggle();
  setupSidebarNavigation();
  setupDropdowns();
  
  // Run router
  handleRouting();
  window.addEventListener('hashchange', handleRouting);
});

// Theme Management
function setupThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggleIcon(newTheme);
    showToast("Đã đổi giao diện thành công!", "info");
  });
}

function updateThemeToggleIcon(theme) {
  const icon = document.getElementById('theme-toggle').querySelector('i');
  if (theme === 'dark') {
    icon.className = 'fa-solid fa-sun';
  } else {
    icon.className = 'fa-solid fa-moon';
  }
}

// Toast Notifications System
export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'fa-circle-check';
  if (type === 'error') icon = 'fa-circle-xmark';
  if (type === 'info') icon = 'fa-circle-info';
  
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span style="font-size: 0.9rem; font-weight: 500;">${message}</span>
  `;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Dialog Modals System
export function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

export function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// Navigation / Sidebar Router
function setupSidebarNavigation() {
  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      window.location.hash = `#/${target}`;
    });
  });
}

// Routing logic
function handleRouting() {
  const hash = window.location.hash || '#/home';
  const route = hash.replace('#/', '').split('/');
  const baseRoute = route[0];
  const param = route[1] || null;

  // Sync role visibility
  updateAuthUI();

  // Route security check
  const adminRoutes = ['admin-dashboard', 'admin-rooms', 'admin-services', 'admin-users', 'admin-settings', 'admin-logs'];
  const staffRoutes = ['staff-dashboard', 'staff-matrix', 'staff-calendar'];
  const customerRoutes = ['customer-dashboard', 'favorites', 'history', 'profile'];

  if (adminRoutes.includes(baseRoute) && (!state.currentUser || state.currentUser.role !== 'admin')) {
    showToast("Quyền truy cập hạn chế! Vui lòng đăng nhập với tài khoản Quản lý.", "error");
    window.location.hash = '#/auth-login';
    return;
  }
  
  if (staffRoutes.includes(baseRoute) && (!state.currentUser || !['staff', 'admin'].includes(state.currentUser.role))) {
    showToast("Quyền truy cập hạn chế! Vui lòng đăng nhập với tài khoản Nhân viên.", "error");
    window.location.hash = '#/auth-login';
    return;
  }

  if (customerRoutes.includes(baseRoute) && (!state.currentUser || state.currentUser.role !== 'customer')) {
    showToast("Vui lòng đăng nhập tài khoản khách hàng để sử dụng tính năng này.", "info");
    window.location.hash = '#/auth-login';
    return;
  }

  // Deactivate old section
  document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));

  // Route mapping and activation
  let targetViewId = 'view-home';
  let pageTitle = 'Trang Chủ';

  if (baseRoute === 'home') {
    targetViewId = 'view-home';
    pageTitle = 'Aura Luxury Hotel & Spa';
    renderFeaturedRooms();
    renderHomePromotions();
  } else if (baseRoute === 'rooms') {
    targetViewId = 'view-rooms';
    pageTitle = 'Danh Sách Phòng Khách Sạn';
    renderRoomsPage();
  } else if (baseRoute === 'room-detail' && param) {
    targetViewId = 'view-room-detail';
    pageTitle = 'Chi Tiết Phòng Hạng Sang';
    renderRoomDetailPage(param);
  } else if (baseRoute === 'customer-dashboard') {
    targetViewId = 'view-customer-dashboard';
    pageTitle = 'Bảng Điều Khiển Khách Hàng';
    renderCustomerDashboard();
  } else if (baseRoute === 'favorites') {
    targetViewId = 'view-favorites';
    pageTitle = 'Danh Sách Phòng Yêu Thích';
    renderFavoritesPage();
  } else if (baseRoute === 'history') {
    targetViewId = 'view-history';
    pageTitle = 'Lịch Sử Đặt Phòng Toàn Bộ';
    renderFullHistory();
  } else if (baseRoute === 'profile') {
    targetViewId = 'view-profile';
    pageTitle = 'Hồ Sơ & Bảo Mật';
    renderProfilePage();
  } else if (baseRoute === 'staff-dashboard') {
    targetViewId = 'view-staff-dashboard';
    pageTitle = 'Nghiệp Vụ Quản Lý Đơn Đặt';
    renderStaffDashboard();
  } else if (baseRoute === 'staff-matrix') {
    targetViewId = 'view-staff-matrix';
    pageTitle = 'Sơ Đồ Phòng Trực Quan';
    renderStaffMatrix();
  } else if (baseRoute === 'staff-calendar') {
    targetViewId = 'view-staff-calendar';
    pageTitle = 'Lịch Trình Chi Tiết';
    renderStaffCalendar();
  } else if (baseRoute === 'admin-dashboard') {
    targetViewId = 'view-admin-dashboard';
    pageTitle = 'Báo Cáo Doanh Thu & Thống Kê';
    renderAdminDashboard();
  } else if (baseRoute === 'admin-rooms') {
    targetViewId = 'view-admin-rooms';
    pageTitle = 'Cơ Cấu Phòng & Hạng Phòng';
    renderAdminRooms();
  } else if (baseRoute === 'admin-services') {
    targetViewId = 'view-admin-services';
    pageTitle = 'Danh Mục Dịch Vụ Khách Sạn';
    renderAdminServices();
  } else if (baseRoute === 'admin-users') {
    targetViewId = 'view-admin-users';
    pageTitle = 'Quản Lý Người Dùng & Nhân Viên';
    renderAdminUsers();
  } else if (baseRoute === 'admin-settings') {
    targetViewId = 'view-admin-settings';
    pageTitle = 'Cấu Hình Phương Thức & Chính Sách';
    renderAdminSettings();
  } else if (baseRoute === 'admin-logs') {
    targetViewId = 'view-admin-logs';
    pageTitle = 'Nhật Ký Nhật Trình Hệ Thống';
    renderAdminLogs();
  } else if (baseRoute.startsWith('auth-')) {
    targetViewId = 'view-auth';
    pageTitle = baseRoute === 'auth-login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Tài Khoản';
    toggleAuthCard(baseRoute === 'auth-login' ? 'login' : 'register');
  }

  // Active routing elements
  const activeSection = document.getElementById(targetViewId);
  if (activeSection) activeSection.classList.add('active');

  const sidebarLink = document.querySelector(`.sidebar-link[data-target="${baseRoute}"]`);
  if (sidebarLink) sidebarLink.classList.add('active');

  document.getElementById('top-nav-title').textContent = pageTitle;
  window.scrollTo(0, 0);
}

// Dropdowns Utility
function setupDropdowns() {
  const bellBtn = document.getElementById('notif-bell-btn');
  const dropdown = document.getElementById('notif-dropdown');
  
  if (bellBtn && dropdown) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
      if (dropdown.style.display === 'block') {
        db.markNotificationsRead(state.currentUser.email);
        document.getElementById('notif-count').style.display = 'none';
      }
    });

    document.addEventListener('click', () => {
      dropdown.style.display = 'none';
    });

    dropdown.addEventListener('click', (e) => e.stopPropagation());
  }
}

// Sync Sidebar Layout and User UI
function updateAuthUI() {
  const user = state.currentUser;
  
  // Show / Hide elements by role
  document.querySelectorAll('.customer-only').forEach(el => el.style.display = (user && user.role === 'customer') ? 'block' : 'none');
  document.querySelectorAll('.staff-only').forEach(el => el.style.display = (user && ['staff', 'admin'].includes(user.role)) ? 'block' : 'none');
  document.querySelectorAll('.admin-only').forEach(el => el.style.display = (user && user.role === 'admin') ? 'block' : 'none');

  if (user) {
    document.getElementById('sidebar-auth-guest').style.display = 'none';
    const profileCard = document.getElementById('sidebar-profile-card');
    profileCard.style.display = 'flex';
    document.getElementById('sidebar-avatar').src = user.avatar;
    document.getElementById('sidebar-username').textContent = user.name;
    
    let roleText = "Thành viên";
    if (user.role === 'staff') roleText = "Nhân viên";
    if (user.role === 'admin') roleText = "Quản trị viên";
    document.getElementById('sidebar-role').textContent = roleText;

    // Render Notifications Bell data
    if (user.role === 'customer') {
      const fullUser = db.getUserByEmail(user.email);
      const notifs = fullUser.notifications || [];
      const unreadCount = notifs.filter(n => !n.read).length;
      
      const countBadge = document.getElementById('notif-count');
      if (unreadCount > 0) {
        countBadge.textContent = unreadCount;
        countBadge.style.display = 'block';
      } else {
        countBadge.style.display = 'none';
      }

      const notifList = document.getElementById('notif-list-dropdown');
      if (notifs.length === 0) {
        notifList.innerHTML = `<p style="font-size:0.8rem; color:var(--text-muted); text-align:center;">Không có thông báo mới.</p>`;
      } else {
        notifList.innerHTML = notifs.map(n => `
          <div style="padding:8px; border-radius:var(--radius-sm); background:${n.read ? 'transparent' : 'var(--primary-glow)'}; border-bottom:1px solid var(--border-color);">
            <h5 style="font-size:0.85rem; font-weight:600;">${n.title}</h5>
            <p style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${n.content}</p>
            <span style="font-size:0.65rem; color:var(--text-muted); display:block; margin-top:4px;">${new Date(n.date).toLocaleString('vi-VN')}</span>
          </div>
        `).join('');
      }
    }
  } else {
    document.getElementById('sidebar-auth-guest').style.display = 'flex';
    document.getElementById('sidebar-profile-card').style.display = 'none';
  }
}

// Authentication Controllers
export function toggleAuthCard(type) {
  const loginCard = document.getElementById('auth-login-card');
  const regCard = document.getElementById('auth-register-card');
  
  if (type === 'login') {
    loginCard.style.display = 'flex';
    regCard.style.display = 'none';
    window.location.hash = '#/auth-login';
  } else {
    loginCard.style.display = 'none';
    regCard.style.display = 'flex';
    window.location.hash = '#/auth-register';
  }
}

export function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-password').value;
  const remember = document.getElementById('login-remember').checked;

  const user = db.getUserByEmail(email);
  if (!user || user.password !== pw) {
    showToast("Email hoặc mật khẩu không chính xác!", "error");
    return;
  }

  if (user.status === 'locked') {
    showToast("Tài khoản này đã bị khóa bởi Quản trị viên.", "error");
    return;
  }

  state.currentUser = user;
  if (remember) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
  }

  addLog(user.email, user.role, "Đăng nhập", "Đăng nhập hệ thống thành công.");
  showToast(`Xin chào quay lại, ${user.name}!`, "success");

  // Redirect based on role
  if (user.role === 'admin') {
    window.location.hash = '#/admin-dashboard';
  } else if (user.role === 'staff') {
    window.location.hash = '#/staff-dashboard';
  } else {
    window.location.hash = '#/home';
  }
}

export function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();
  const address = document.getElementById('reg-address').value.trim();
  const password = document.getElementById('reg-password').value;

  // Validation checks
  if (db.getUserByEmail(email)) {
    showToast("Email này đã tồn tại trong hệ thống!", "error");
    return;
  }
  if (db.getUsers().find(u => u.phone === phone)) {
    showToast("Số điện thoại này đã được sử dụng!", "error");
    return;
  }
  if (password.length < 6) {
    showToast("Mật khẩu phải tối thiểu 6 ký tự!", "error");
    return;
  }

  const newUser = db.createUser({
    email, password, name, phone, address, role: "customer"
  });

  addLog(email, "customer", "Đăng ký tài khoản", "Đăng ký tài khoản thành viên mới.");
  showToast("Đăng ký thành công! Hãy đăng nhập.", "success");
  toggleAuthCard('login');
}

export function logout() {
  if (state.currentUser) {
    addLog(state.currentUser.email, state.currentUser.role, "Đăng xuất", "Đăng xuất khỏi hệ thống.");
  }
  state.currentUser = null;
  sessionStorage.removeItem('currentUser');
  localStorage.removeItem('currentUser');
  showToast("Đăng xuất thành công.", "info");
  window.location.hash = '#/home';
}

export function clearNotifications() {
  if (state.currentUser) {
    db.markNotificationsRead(state.currentUser.email);
    updateAuthUI();
    showToast("Đã đọc tất cả thông báo.", "success");
  }
}

// ---------------- GUEST / HOME CONTROLLERS ----------------
function renderFeaturedRooms() {
  const roomTypes = db.getRoomTypes();
  const rooms = db.getRooms();
  const container = document.getElementById('featured-rooms-list');
  
  // Lấy ra 3 loại phòng tiêu biểu đại diện Standard, Deluxe, VIP
  const featuredTypes = roomTypes.filter(rt => ['std', 'dlx', 'vip'].includes(rt.id));
  
  container.innerHTML = featuredTypes.map(rt => {
    const isFav = state.currentUser && state.currentUser.favorites?.includes(rt.id);
    const priceText = rt.price.toLocaleString('vi-VN');
    
    // Đếm số lượng phòng loại này còn trống
    const vacantCount = rooms.filter(r => r.type === rt.id && r.status === 'vacant').length;
    const vacancyLabel = vacantCount > 0 ? `<span class="room-badge" style="background-color: var(--color-vacant);">Còn trống: ${vacantCount}</span>` : `<span class="room-badge" style="background-color: var(--color-maintenance);">Hết phòng</span>`;
    
    // Giao diện gradient màu sắc phòng đại diện
    let gradient = "linear-gradient(135deg, #a78bfa, #7c3aed)";
    if (rt.id === 'std') gradient = "linear-gradient(135deg, #94a3b8, #475569)";
    if (rt.id === 'vip') gradient = "linear-gradient(135deg, #fcd34d, #d97706)";
    
    return `
      <div class="glass-card room-card">
        <div class="room-card-img" style="background: ${gradient};">
          ${vacancyLabel}
          ${state.currentUser && state.currentUser.role === 'customer' ? `
            <div class="favorite-btn" onclick="event.stopPropagation(); app.toggleFav('${rt.id}')">
              <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
            </div>
          ` : ''}
          <div class="room-card-img-placeholder">
            <i class="fa-solid fa-bed"></i>
          </div>
        </div>
        <div class="room-card-content">
          <h3>${rt.vietnameseName} (${rt.name})</h3>
          <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.5;">${rt.description.substring(0, 100)}...</p>
          <div class="room-specs">
            <span><i class="fa-solid fa-expand"></i> ${rt.size} m²</span>
            <span><i class="fa-solid fa-users"></i> Tối đa ${rt.capacity} khách</span>
          </div>
          <div class="room-price-row">
            <div class="room-price">${priceText}đ<span> / Đêm</span></div>
            <button class="btn-primary" onclick="window.location.hash = '#/room-detail/${rt.id}'">Xem Chi Tiết</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderHomePromotions() {
  const promos = db.getPromotions().filter(p => p.active);
  const container = document.getElementById('home-promo-list');
  
  if (promos.length === 0) {
    container.innerHTML = `<p style="font-size:0.85rem; color:var(--text-muted);">Hiện tại chưa có khuyến mãi nào đang áp dụng.</p>`;
    return;
  }
  
  container.innerHTML = promos.map(p => `
    <div style="background:var(--primary-glow); border:1px dashed var(--primary); padding:16px; border-radius:var(--radius-sm); display:flex; flex-direction:column; gap:6px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-family:var(--font-heading); font-weight:800; color:var(--primary); font-size:1.1rem; letter-spacing:1px;">${p.code}</span>
        <span class="status-badge" style="background-color:var(--accent); color:white;">GIẢM ${p.type === 'percent' ? p.discount + '%' : p.discount.toLocaleString('vi-VN') + 'đ'}</span>
      </div>
      <p style="font-size:0.85rem; color:var(--text-main); font-weight:500;">${p.description}</p>
      ${p.minSpend > 0 ? `<p style="font-size:0.75rem; color:var(--text-muted);">* Áp dụng đơn từ ${p.minSpend.toLocaleString('vi-VN')}đ</p>` : ''}
    </div>
  `).join('');
}

export function handleContact(e) {
  e.preventDefault();
  const name = document.getElementById('contact-name').value;
  const email = document.getElementById('contact-email').value;
  const phone = document.getElementById('contact-phone').value;
  const msg = document.getElementById('contact-message').value;

  addLog(email, "guest", "Gửi phản hồi", `Khách gửi liên hệ: ${name} (${phone}). Nội dung: ${msg.substring(0, 50)}...`);
  showToast("Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.", "success");
  
  document.getElementById('contact-form').reset();
}

// ---------------- ROOM DIRECTORY CONTROLLERS ----------------
function renderRoomsPage() {
  // Populate Room Types filter select
  const typeSelect = document.getElementById('search-type');
  const roomTypes = db.getRoomTypes();
  
  let optionsHtml = `<option value="all">Tất cả loại phòng</option>`;
  optionsHtml += roomTypes.map(rt => `<option value="${rt.id}">${rt.vietnameseName}</option>`).join('');
  typeSelect.innerHTML = optionsHtml;
  
  // Populate advanced amenities filter checkboxes
  const amenitiesList = document.getElementById('filter-amenities-list');
  // Thu thập tất cả các tiện ích từ các loại phòng
  const allAmenities = [...new Set(roomTypes.flatMap(rt => rt.amenities))];
  
  amenitiesList.innerHTML = allAmenities.map(am => `
    <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;">
      <input type="checkbox" class="filter-amenity-checkbox" value="${am}" onchange="app.filterRooms()"> ${am}
    </label>
  `).join('');

  // Default dates
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  
  document.getElementById('search-checkin').value = today;
  document.getElementById('search-checkout').value = tomorrow;

  filterRooms();
}

export function filterRooms() {
  const checkinVal = document.getElementById('search-checkin').value;
  const checkoutVal = document.getElementById('search-checkout').value;
  const guestCount = parseInt(document.getElementById('search-guests').value);
  const typeFilter = document.getElementById('search-type').value;
  const maxPriceVal = document.getElementById('search-price').value;
  
  const bedFilter = document.getElementById('filter-beds').value;
  const vacancyOnly = document.getElementById('filter-vacancy-only').checked;
  
  const amenityCheckboxes = document.querySelectorAll('.filter-amenity-checkbox:checked');
  const selectedAmenities = Array.from(amenityCheckboxes).map(cb => cb.value);

  const roomTypes = db.getRoomTypes();
  const rooms = db.getRooms();
  const bookings = db.getBookings();

  // 1. Phân loại theo loại phòng
  let filteredTypes = roomTypes.filter(rt => {
    // Lọc theo loại phòng
    if (typeFilter !== 'all' && rt.id !== typeFilter) return false;
    
    // Lọc theo sức chứa
    if (rt.capacity < guestCount) return false;
    
    // Lọc theo mức giá tối đa
    if (maxPriceVal !== 'all' && rt.price > parseInt(maxPriceVal)) return false;

    // Lọc theo loại giường
    if (bedFilter !== 'all' && !rt.beds.includes(bedFilter)) return false;

    // Lọc theo danh sách tiện nghi được chọn
    if (selectedAmenities.length > 0) {
      const hasAll = selectedAmenities.every(am => rt.amenities.includes(am));
      if (!hasAll) return false;
    }

    return true;
  });

  const container = document.getElementById('main-rooms-list');
  
  if (filteredTypes.length === 0) {
    container.innerHTML = `
      <div class="glass-card" style="padding: 40px; text-align: center; color: var(--text-muted);">
        <i class="fa-solid fa-hotel" style="font-size: 3rem; margin-bottom: 16px;"></i>
        <h3>Không tìm thấy phòng phù hợp</h3>
        <p style="margin-top: 8px;">Vui lòng điều chỉnh điều kiện tìm kiếm hoặc đổi ngày lưu trú.</p>
      </div>
    `;
    return;
  }

  // Lấy ra tất cả các phòng thuộc các loại phòng đã lọc
  let finalRoomsHtml = '';
  let count = 0;

  filteredTypes.forEach(rt => {
    // Tìm các phòng thuộc hạng này
    const classRooms = rooms.filter(r => r.type === rt.id);
    
    classRooms.forEach(room => {
      // 2. Lọc phòng trống trong khoảng ngày đã chọn (Nếu nhập ngày)
      let isAvailable = true;
      
      if (checkinVal && checkoutVal) {
        // Kiểm tra chồng chéo lịch đặt phòng
        const overlap = bookings.find(b => {
          if (b.roomId === room.id && !['cancelled', 'completed'].includes(b.status)) {
            // Checkin1 < Checkout2 AND Checkout1 > Checkin2
            return (checkinVal < b.checkOut && checkoutVal > b.checkIn);
          }
          return false;
        });
        if (overlap) {
          isAvailable = false;
        }
      }

      // Lọc dọn dẹp, bảo trì
      if (['cleaning', 'maintenance'].includes(room.status)) {
        isAvailable = false;
      }

      // Nếu chỉ hiện phòng trống mà phòng này bận thì bỏ qua
      if (vacancyOnly && !isAvailable) return;

      count++;
      const priceText = rt.price.toLocaleString('vi-VN');
      const isFav = state.currentUser && state.currentUser.favorites?.includes(rt.id);
      
      let statusTag = `<span class="room-badge" style="background-color: var(--color-vacant);">Có sẵn để đặt</span>`;
      if (!isAvailable) {
        if (room.status === 'maintenance') {
          statusTag = `<span class="room-badge" style="background-color: var(--color-maintenance);">Đang bảo trì</span>`;
        } else if (room.status === 'cleaning') {
          statusTag = `<span class="room-badge" style="background-color: var(--color-cleaning);">Đang dọn dẹp</span>`;
        } else {
          statusTag = `<span class="room-badge" style="background-color: var(--color-maintenance);">Đã có khách đặt</span>`;
        }
      }

      let gradient = "linear-gradient(135deg, #a78bfa, #7c3aed)";
      if (rt.id === 'std') gradient = "linear-gradient(135deg, #94a3b8, #475569)";
      if (rt.id === 'vip') gradient = "linear-gradient(135deg, #fcd34d, #d97706)";

      finalRoomsHtml += `
        <div class="glass-card room-card">
          <div class="room-card-img" style="background: ${gradient};">
            ${statusTag}
            <span style="position:absolute; bottom:12px; left:12px; background:rgba(0,0,0,0.6); padding:4px 8px; border-radius:4px; font-size:0.75rem; font-weight:700; color:white;">PHÒNG ${room.name}</span>
            ${state.currentUser && state.currentUser.role === 'customer' ? `
              <div class="favorite-btn" onclick="event.stopPropagation(); app.toggleFav('${rt.id}')">
                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              </div>
            ` : ''}
            <div class="room-card-img-placeholder">
              <i class="fa-solid fa-door-open"></i>
            </div>
          </div>
          <div class="room-card-content">
            <h3>${rt.vietnameseName}</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.5;">${rt.description.substring(0, 95)}...</p>
            <div class="room-specs">
              <span><i class="fa-solid fa-expand"></i> ${rt.size} m²</span>
              <span><i class="fa-solid fa-users"></i> ${rt.capacity} Khách</span>
              <span><i class="fa-solid fa-bed"></i> ${rt.beds.split(' ')[1]} Giường</span>
            </div>
            <div class="room-price-row">
              <div class="room-price">${priceText}đ<span> / Đêm</span></div>
              <button class="btn-primary" onclick="window.location.hash = '#/room-detail/${rt.id}'">Xem Chi Tiết</button>
            </div>
          </div>
        </div>
      `;
    });
  });

  if (count === 0) {
    container.innerHTML = `
      <div class="glass-card" style="padding: 40px; text-align: center; color: var(--text-muted);">
        <i class="fa-solid fa-hotel" style="font-size: 3rem; margin-bottom: 16px;"></i>
        <h3>Không còn phòng trống</h3>
        <p style="margin-top: 8px;">Tất cả phòng thỏa mãn bộ lọc đều đã được đặt kín trong khung thời gian này.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = finalRoomsHtml;
}

export function resetRoomFilters() {
  document.getElementById('search-type').value = 'all';
  document.getElementById('search-price').value = 'all';
  document.getElementById('filter-beds').value = 'all';
  document.getElementById('filter-vacancy-only').checked = false;
  document.querySelectorAll('.filter-amenity-checkbox').forEach(cb => cb.checked = false);
  filterRooms();
}

export function toggleFav(roomTypeId) {
  if (!state.currentUser) {
    showToast("Vui lòng đăng nhập để lưu yêu thích.", "info");
    window.location.hash = '#/auth-login';
    return;
  }
  
  const favs = db.toggleFavorite(state.currentUser.email, roomTypeId);
  state.currentUser.favorites = favs;
  
  // Cập nhật lại UI tương ứng
  const hash = window.location.hash;
  if (hash.includes('rooms')) {
    filterRooms();
  } else if (hash.includes('home')) {
    renderFeaturedRooms();
  } else if (hash.includes('favorites')) {
    renderFavoritesPage();
  } else if (hash.includes('customer-dashboard')) {
    renderCustomerDashboard();
  }
  
  showToast("Đã cập nhật danh sách yêu thích.", "success");
}

// ---------------- DETAIL PAGE & BOOKING WIDGET ----------------
function renderRoomDetailPage(typeId) {
  const roomTypes = db.getRoomTypes();
  const rt = roomTypes.find(t => t.id === typeId);
  
  if (!rt) {
    showToast("Hạng phòng không tồn tại!", "error");
    window.location.hash = '#/rooms';
    return;
  }

  state.selectedRoomType = rt;

  // Render specifications
  document.getElementById('detail-room-name').textContent = rt.vietnameseName + " (" + rt.name + ")";
  document.getElementById('detail-spec-size').innerHTML = `<i class="fa-solid fa-expand"></i> Diện tích: ${rt.size} m²`;
  document.getElementById('detail-spec-capacity').innerHTML = `<i class="fa-solid fa-users"></i> Sức chứa: Tối đa ${rt.capacity} người lớn`;
  document.getElementById('detail-spec-beds').innerHTML = `<i class="fa-solid fa-bed"></i> Giường ngủ: ${rt.beds}`;
  document.getElementById('detail-description').textContent = rt.description;
  document.getElementById('detail-policy').textContent = rt.policy + " " + db.getSettings().refundRules;

  // Render photos gallery (gradients styling)
  let gradient1 = "linear-gradient(135deg, #a78bfa, #7c3aed)";
  let gradient2 = "linear-gradient(135deg, #c084fc, #9333ea)";
  let gradient3 = "linear-gradient(135deg, #ddd6fe, #8b5cf6)";
  
  if (rt.id === 'std') {
    gradient1 = "linear-gradient(135deg, #94a3b8, #475569)";
    gradient2 = "linear-gradient(135deg, #cbd5e1, #64748b)";
    gradient3 = "linear-gradient(135deg, #e2e8f0, #334155)";
  } else if (rt.id === 'vip') {
    gradient1 = "linear-gradient(135deg, #fcd34d, #d97706)";
    gradient2 = "linear-gradient(135deg, #fef08a, #ca8a04)";
    gradient3 = "linear-gradient(135deg, #fef9c3, #b45309)";
  }

  const gallery = document.getElementById('detail-gallery');
  gallery.innerHTML = `
    <div class="gallery-large" style="background: ${gradient1};"></div>
    <div class="gallery-thumb" style="background: ${gradient2};"></div>
    <div class="gallery-thumb" style="background: ${gradient3};"></div>
  `;

  // Render amenities
  const amenitiesContainer = document.getElementById('detail-amenities');
  amenitiesContainer.innerHTML = rt.amenities.map(am => `
    <div class="amenity-item">
      <i class="fa-solid fa-circle-check"></i>
      <span>${am}</span>
    </div>
  `).join('');

  // Render reviews list
  const reviews = db.getReviews().filter(rev => rev.roomType === rt.id);
  const totalRating = reviews.reduce((sum, r) => sum + r.stars, 0);
  const avgRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : "5.0";
  
  document.getElementById('detail-avg-rating').textContent = avgRating;
  document.getElementById('detail-total-reviews').textContent = `(${reviews.length} đánh giá)`;
  
  // Render star rating icons
  const avgStarsDiv = document.getElementById('detail-avg-stars');
  avgStarsDiv.innerHTML = getStarIcons(parseFloat(avgRating));

  const reviewsList = document.getElementById('detail-reviews-list');
  if (reviews.length === 0) {
    reviewsList.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); font-style: italic; text-align: center;">Chưa có nhận xét nào từ khách hàng cũ.</p>`;
  } else {
    reviewsList.innerHTML = reviews.map(rev => `
      <div class="review-item">
        <div class="review-header">
          <div>
            <strong>${rev.customerName}</strong>
            <span style="font-size:0.75rem; color:var(--text-muted); margin-left:8px;">${new Date(rev.date).toLocaleDateString('vi-VN')}</span>
          </div>
          <div class="stars-container">${getStarIcons(rev.stars)}</div>
        </div>
        <p style="font-size:0.85rem; color:var(--text-main); line-height:1.5;">${rev.comment}</p>
      </div>
    `).join('');
  }

  // Booking Flow box init
  const bookingWidgetRoomInfo = document.getElementById('booking-widget-room-info');
  bookingWidgetRoomInfo.innerHTML = `
    <div style="width:40px; height:40px; border-radius:50%; background:${gradient1}; display:flex; align-items:center; justify-content:center; color:white;"><i class="fa-solid fa-bed"></i></div>
    <div>
      <h4 style="font-size:1.05rem;">${rt.vietnameseName}</h4>
      <p style="font-size:0.85rem; color:var(--primary); font-weight:700;">${rt.price.toLocaleString('vi-VN')}đ / Đêm</p>
    </div>
  `;

  // Default dates for booking box
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  document.getElementById('booking-checkin').value = today;
  document.getElementById('booking-checkout').value = tomorrow;

  // Clear promo code input
  document.getElementById('booking-promo').value = '';
  const promoMsg = document.getElementById('booking-promo-msg');
  promoMsg.style.display = 'none';

  // Load available rooms list of this type
  updateBookingRoomOptions();
  calculateBookingEstimate();
}

function getStarIcons(stars) {
  let starsHtml = '';
  const rounded = Math.round(stars);
  for (let i = 1; i <= 5; i++) {
    if (i <= rounded) {
      starsHtml += `<i class="fa-solid fa-star"></i>`;
    } else {
      starsHtml += `<i class="fa-regular fa-star"></i>`;
    }
  }
  return starsHtml;
}

// Populate available rooms matching the check-in range
function updateBookingRoomOptions() {
  const checkinVal = document.getElementById('booking-checkin').value;
  const checkoutVal = document.getElementById('booking-checkout').value;
  const select = document.getElementById('booking-room-select');
  
  if (!state.selectedRoomType) return;
  
  const rooms = db.getRooms().filter(r => r.type === state.selectedRoomType.id && r.status !== 'maintenance');
  const bookings = db.getBookings();

  // Lọc xem những phòng nào không bị trùng lịch đặt trong khoảng ngày checkin - checkout
  const availableRooms = rooms.filter(room => {
    if (!checkinVal || !checkoutVal) return true;
    
    // Nếu có đơn đặt phòng nào trùng lịch thì loại
    const isOccupied = bookings.some(b => {
      if (b.roomId === room.id && !['cancelled', 'completed'].includes(b.status)) {
        return (checkinVal < b.checkOut && checkoutVal > b.checkIn);
      }
      return false;
    });

    return !isOccupied;
  });

  if (availableRooms.length === 0) {
    select.innerHTML = `<option value="">-- Hết phòng trống trong ngày này --</option>`;
  } else {
    select.innerHTML = availableRooms.map(r => `<option value="${r.id}">Phòng số ${r.name}</option>`).join('');
  }
}

// Calculate the booking pricing in real-time
export function calculateBookingEstimate() {
  updateBookingRoomOptions();

  const checkinVal = document.getElementById('booking-checkin').value;
  const checkoutVal = document.getElementById('booking-checkout').value;
  
  if (!checkinVal || !checkoutVal || !state.selectedRoomType) return;

  const date1 = new Date(checkinVal);
  const date2 = new Date(checkoutVal);
  
  // Validations
  if (date2 <= date1) {
    document.getElementById('booking-cost-breakdown').style.display = 'none';
    return;
  }

  document.getElementById('booking-cost-breakdown').style.display = 'flex';

  const diffTime = Math.abs(date2 - date1);
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const pricePerNight = state.selectedRoomType.price;
  const subtotal = pricePerNight * nights;
  
  // Check applied promo code
  const promoInput = document.getElementById('booking-promo').value.trim().toUpperCase();
  let discount = 0;
  
  if (promoInput) {
    const promo = db.getPromotionByCode(promoInput);
    if (promo && subtotal >= promo.minSpend) {
      if (promo.type === 'percent') {
        discount = (subtotal * promo.discount) / 100;
      } else {
        discount = promo.discount;
      }
    }
  }

  const tax = ((subtotal - discount) * db.getSettings().taxRate) / 100;
  const grandtotal = subtotal - discount + tax;

  state.bookingEstimate = {
    nights,
    subtotal,
    discount,
    tax,
    grandtotal,
    promoCode: discount > 0 ? promoInput : ""
  };

  document.getElementById('calc-nights').textContent = nights;
  document.getElementById('calc-subtotal').textContent = subtotal.toLocaleString('vi-VN') + 'đ';
  
  const promoRow = document.getElementById('calc-promo-row');
  if (discount > 0) {
    promoRow.style.display = 'flex';
    document.getElementById('calc-promo-discount').textContent = `-${discount.toLocaleString('vi-VN')}đ`;
  } else {
    promoRow.style.display = 'none';
  }

  document.getElementById('calc-tax').textContent = tax.toLocaleString('vi-VN') + 'đ';
  document.getElementById('calc-grandtotal').textContent = grandtotal.toLocaleString('vi-VN') + 'đ';
}

export function applyPromoCode() {
  const code = document.getElementById('booking-promo').value.trim().toUpperCase();
  const msg = document.getElementById('booking-promo-msg');
  
  if (!code) {
    msg.style.display = 'none';
    return;
  }

  const promo = db.getPromotionByCode(code);
  if (!promo) {
    msg.textContent = "Mã khuyến mãi không tồn tại hoặc đã hết hạn.";
    msg.className = "text-error";
    msg.style.color = "var(--color-maintenance)";
    msg.style.display = 'block';
    // Clear discount
    if (state.bookingEstimate) state.bookingEstimate.discount = 0;
    calculateBookingEstimate();
    return;
  }

  // Check minspend
  if (state.bookingEstimate && state.bookingEstimate.subtotal < promo.minSpend) {
    msg.textContent = `Mã yêu cầu hóa đơn phòng từ ${promo.minSpend.toLocaleString('vi-VN')}đ`;
    msg.className = "text-error";
    msg.style.color = "var(--color-maintenance)";
    msg.style.display = 'block';
    calculateBookingEstimate();
    return;
  }

  msg.textContent = `Áp dụng thành công: ${promo.description}`;
  msg.style.color = "var(--color-vacant)";
  msg.style.display = 'block';

  calculateBookingEstimate();
}

export function handleBookingSubmit(e) {
  e.preventDefault();
  
  if (!state.currentUser) {
    showToast("Vui lòng đăng nhập trước khi đặt phòng.", "info");
    window.location.hash = '#/auth-login';
    return;
  }

  if (state.currentUser.role !== 'customer') {
    showToast("Chỉ tài khoản khách hàng mới thực hiện được nghiệp vụ đặt phòng.", "error");
    return;
  }

  const roomId = document.getElementById('booking-room-select').value;
  if (!roomId) {
    showToast("Vui lòng chọn mã số phòng muốn đặt.", "error");
    return;
  }

  const checkinVal = document.getElementById('booking-checkin').value;
  const checkoutVal = document.getElementById('booking-checkout').value;
  
  const checkinDate = new Date(checkinVal);
  const checkoutDate = new Date(checkoutVal);
  const today = new Date();
  today.setHours(0,0,0,0);
  
  if (checkinDate < today) {
    showToast("Ngày nhận phòng không hợp lệ (không được ở quá khứ).", "error");
    return;
  }
  if (checkoutDate <= checkinDate) {
    showToast("Ngày trả phòng phải sau ngày nhận phòng.", "error");
    return;
  }

  // Show checkout confirmation popup modal
  const room = db.getRooms().find(r => r.id === roomId);
  document.getElementById('confirm-room-type').textContent = state.selectedRoomType.vietnameseName;
  document.getElementById('confirm-room-num').textContent = room.name;
  document.getElementById('confirm-cust-name').textContent = state.currentUser.name;
  document.getElementById('confirm-cust-phone').textContent = state.currentUser.phone;
  document.getElementById('confirm-checkin').textContent = new Date(checkinVal).toLocaleDateString('vi-VN');
  document.getElementById('confirm-checkout').textContent = new Date(checkoutVal).toLocaleDateString('vi-VN');
  document.getElementById('confirm-nights').textContent = state.bookingEstimate.nights;
  document.getElementById('confirm-total').textContent = state.bookingEstimate.grandtotal.toLocaleString('vi-VN') + 'đ';

  openModal('modal-booking-confirm');
}

export function commitBooking() {
  const roomId = document.getElementById('booking-room-select').value;
  const checkinVal = document.getElementById('booking-checkin').value;
  const checkoutVal = document.getElementById('booking-checkout').value;
  const guests = parseInt(document.getElementById('booking-guests').value);
  const notes = document.getElementById('booking-notes').value.trim();

  const newBooking = db.createBooking({
    customerEmail: state.currentUser.email,
    customerName: state.currentUser.name,
    customerPhone: state.currentUser.phone,
    roomId: roomId,
    roomType: state.selectedRoomType.id,
    checkIn: checkinVal,
    checkOut: checkoutVal,
    roomPrice: state.selectedRoomType.price,
    guests: guests,
    total: state.bookingEstimate.grandtotal,
    status: "pending", // Đơn mới luôn ở trạng thái chờ duyệt
    notes: notes,
    promoCodeUsed: state.bookingEstimate.promoCode
  });

  addLog(state.currentUser.email, "customer", "Đặt phòng", `Tạo đơn đặt phòng ${newBooking.id} phòng số ${roomId}.`);
  
  // Gửi thông báo đến customer
  db.addNotification(
    state.currentUser.email,
    "Đặt phòng thành công",
    `Đơn đặt phòng mã ${newBooking.id} đã được tạo thành công và đang chờ nhân viên duyệt duyệt.`
  );

  closeModal('modal-booking-confirm');
  showToast("Đặt phòng thành công! Đơn hàng đang được chờ duyệt.", "success");
  window.location.hash = '#/history';
}

// ---------------- CUSTOMER PORTAL CONTROLLERS ----------------
function renderCustomerDashboard() {
  const email = state.currentUser.email;
  const bookings = db.getBookings().filter(b => b.customerEmail === email);
  
  // Calculate stats
  const totalCount = bookings.length;
  const activeCount = bookings.filter(b => b.status === 'in-use').length;
  
  // Tổng tiền đã thanh toán (PaidAmount)
  const totalPaid = bookings.reduce((sum, b) => sum + b.paidAmount, 0);

  document.getElementById('cust-stat-total').textContent = totalCount;
  document.getElementById('cust-stat-active').textContent = activeCount;
  document.getElementById('cust-stat-paid').textContent = totalPaid.toLocaleString('vi-VN') + 'đ';

  // Render recent 3 bookings
  const recentBookings = [...bookings].sort((a,b) => new Date(b.bookingDate) - new Date(a.bookingDate)).slice(0, 3);
  const tbody = document.getElementById('customer-bookings-tbody');
  
  if (recentBookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Không có đơn đặt phòng nào gần đây.</td></tr>`;
  } else {
    tbody.innerHTML = recentBookings.map(b => {
      const room = db.getRooms().find(r => r.id === b.roomId);
      return `
        <tr>
          <td><strong>${b.id}</strong></td>
          <td>Phòng ${room ? room.name : '-'}</td>
          <td style="font-size:0.8rem;">${new Date(b.checkIn).toLocaleDateString('vi-VN')} - ${new Date(b.checkOut).toLocaleDateString('vi-VN')}</td>
          <td>${b.total.toLocaleString('vi-VN')}đ</td>
          <td>${getStatusBadge(b.status)}</td>
          <td>
            <div style="display:flex; gap:8px;">
              <button class="btn-secondary" onclick="app.showBookingDetails('${b.id}')" style="padding:6px 12px; font-size:0.8rem;">Chi tiết</button>
              ${b.status === 'pending' || b.status === 'confirmed' ? `
                <button class="btn-primary" onclick="app.openCancelModal('${b.id}')" style="background:var(--color-maintenance); border-color:var(--color-maintenance); padding:6px 12px; font-size:0.8rem;">Hủy</button>
              ` : ''}
              ${b.status === 'completed' && !b.isReviewed ? `
                <button class="btn-primary" onclick="app.openReviewModal('${b.id}')" style="background:var(--accent); border-color:var(--accent); padding:6px 12px; font-size:0.8rem;">Đánh giá</button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Render favorites listing
  const favList = document.getElementById('customer-favorites-list');
  const favTypes = db.getRoomTypes().filter(rt => state.currentUser.favorites?.includes(rt.id));
  
  if (favTypes.length === 0) {
    favList.innerHTML = `<p style="font-size:0.8rem; color:var(--text-muted); text-align:center;">Chưa có hạng phòng nào trong danh sách yêu thích.</p>`;
  } else {
    favList.innerHTML = favTypes.map(rt => `
      <div style="display:flex; align-items:center; justify-content:space-between; padding:8px 12px; background:var(--bg-app); border-radius:var(--radius-sm);">
        <div>
          <h5 style="font-size:0.85rem;">${rt.vietnameseName}</h5>
          <span style="font-size:0.75rem; color:var(--primary); font-weight:700;">${rt.price.toLocaleString('vi-VN')}đ / Đêm</span>
        </div>
        <div style="display:flex; gap:8px;">
          <a href="#/room-detail/${rt.id}" class="btn-secondary" style="padding:4px 8px; font-size:0.7rem;"><i class="fa-solid fa-eye"></i></a>
          <button class="btn-secondary" onclick="app.toggleFav('${rt.id}')" style="padding:4px 8px; font-size:0.7rem; color:var(--color-maintenance);"><i class="fa-solid fa-heart"></i></button>
        </div>
      </div>
    `).join('');
  }
}

function getStatusBadge(status) {
  let text = "Chờ xác nhận";
  let cls = "status-pending";
  
  if (status === 'confirmed') { text = "Đã xác nhận"; cls = "status-confirmed"; }
  else if (status === 'in-use') { text = "Đang ở"; cls = "status-in-use"; }
  else if (status === 'completed') { text = "Đã trả phòng"; cls = "status-completed"; }
  else if (status === 'cancelled') { text = "Đã hủy"; cls = "status-cancelled"; }
  
  return `<span class="status-badge ${cls}">${text}</span>`;
}

function renderFavoritesPage() {
  const container = document.getElementById('favorites-rooms-list');
  const roomTypes = db.getRoomTypes();
  const favTypes = roomTypes.filter(rt => state.currentUser.favorites?.includes(rt.id));

  if (favTypes.length === 0) {
    container.innerHTML = `
      <div class="glass-card" style="padding: 40px; text-align: center; color: var(--text-muted); grid-column: span 3;">
        <i class="fa-solid fa-heart" style="font-size: 3rem; margin-bottom: 16px; color:var(--color-maintenance);"></i>
        <h3>Danh sách yêu thích trống</h3>
        <p style="margin-top: 8px;">Hãy lướt xem các hạng phòng của chúng tôi và lưu lại phòng bạn yêu thích!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = favTypes.map(rt => {
    const priceText = rt.price.toLocaleString('vi-VN');
    let gradient = "linear-gradient(135deg, #a78bfa, #7c3aed)";
    if (rt.id === 'std') gradient = "linear-gradient(135deg, #94a3b8, #475569)";
    if (rt.id === 'vip') gradient = "linear-gradient(135deg, #fcd34d, #d97706)";

    return `
      <div class="glass-card room-card">
        <div class="room-card-img" style="background: ${gradient};">
          <div class="favorite-btn" onclick="app.toggleFav('${rt.id}')">
            <i class="fa-solid fa-heart"></i>
          </div>
          <div class="room-card-img-placeholder">
            <i class="fa-solid fa-bed"></i>
          </div>
        </div>
        <div class="room-card-content">
          <h3>${rt.vietnameseName}</h3>
          <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.5;">${rt.description.substring(0, 100)}...</p>
          <div class="room-specs">
            <span><i class="fa-solid fa-expand"></i> ${rt.size} m²</span>
            <span><i class="fa-solid fa-users"></i> ${rt.capacity} Khách</span>
          </div>
          <div class="room-price-row">
            <div class="room-price">${priceText}đ<span> / Đêm</span></div>
            <button class="btn-primary" onclick="window.location.hash = '#/room-detail/${rt.id}'">Đặt phòng</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export function renderFullHistory() {
  const email = state.currentUser.email;
  const filterVal = document.getElementById('history-filter-status').value;
  
  let bookings = db.getBookings().filter(b => b.customerEmail === email);
  if (filterVal !== 'all') {
    bookings = bookings.filter(b => b.status === filterVal);
  }

  // Sort newest first
  bookings.sort((a,b) => new Date(b.bookingDate) - new Date(a.bookingDate));

  const tbody = document.getElementById('history-full-tbody');
  
  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">Không tìm thấy đơn đặt phòng nào.</td></tr>`;
    return;
  }

  tbody.innerHTML = bookings.map(b => {
    const room = db.getRooms().find(r => r.id === b.roomId);
    return `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>Phòng ${room ? room.name : '-'} (${b.roomType.toUpperCase()})</td>
        <td>${new Date(b.checkIn).toLocaleDateString('vi-VN')}</td>
        <td>${new Date(b.checkOut).toLocaleDateString('vi-VN')}</td>
        <td>${b.total.toLocaleString('vi-VN')}đ</td>
        <td>${getStatusBadge(b.status)}</td>
        <td>
          <div style="display:flex; gap:8px;">
            <button class="btn-secondary" onclick="app.showBookingDetails('${b.id}')" style="padding:6px 12px; font-size:0.8rem;">Chi tiết</button>
            ${b.status === 'pending' || b.status === 'confirmed' ? `
              <button class="btn-primary" onclick="app.openCancelModal('${b.id}')" style="background:var(--color-maintenance); border-color:var(--color-maintenance); padding:6px 12px; font-size:0.8rem;">Hủy</button>
            ` : ''}
            ${b.status === 'completed' && !b.isReviewed ? `
              <button class="btn-primary" onclick="app.openReviewModal('${b.id}')" style="background:var(--accent); border-color:var(--accent); padding:6px 12px; font-size:0.8rem;">Đánh giá</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Show booking details in modal popup
export function showBookingDetails(bookingId) {
  const b = db.getBookingById(bookingId);
  if (!b) return;

  const room = db.getRooms().find(r => r.id === b.roomId);
  const type = db.getRoomTypes().find(t => t.id === b.roomType);

  // Mượn popup staff modal để hiển thị thông tin dạng readonly cho khách
  document.getElementById('staff-booking-id').textContent = b.id;
  document.getElementById('sb-cust-name').textContent = b.customerName;
  document.getElementById('sb-cust-phone').textContent = b.customerPhone;
  document.getElementById('sb-checkin').textContent = new Date(b.checkIn).toLocaleDateString('vi-VN') + " (14:00)";
  document.getElementById('sb-checkout').textContent = new Date(b.checkOut).toLocaleDateString('vi-VN') + " (12:00)";
  document.getElementById('sb-room-num').textContent = room ? room.name : '-';
  document.getElementById('sb-room-type').textContent = type ? type.vietnameseName : '-';
  document.getElementById('sb-notes').textContent = b.notes || 'Không có';
  document.getElementById('sb-status-badge').innerHTML = getStatusBadge(b.status);

  // Hide staff actions
  document.getElementById('staff-action-box').style.display = 'none';

  openModal('modal-staff-booking');
}

// Customer Profile Control
function renderProfilePage() {
  const user = db.getUserByEmail(state.currentUser.email);
  
  document.getElementById('profile-avatar-img').src = user.avatar;
  document.getElementById('profile-card-name').textContent = user.name;
  document.getElementById('profile-card-email').textContent = user.email;

  document.getElementById('profile-name').value = user.name;
  document.getElementById('profile-phone').value = user.phone;
  document.getElementById('profile-address').value = user.address || '';
  
  // Clear password inputs
  document.getElementById('pw-old').value = '';
  document.getElementById('pw-new').value = '';
  document.getElementById('pw-confirm').value = '';
}

export function handleProfileUpdate(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name').value.trim();
  const phone = document.getElementById('profile-phone').value.trim();
  const address = document.getElementById('profile-address').value.trim();

  // Validate phone uniqueness
  const existUser = db.getUsers().find(u => u.phone === phone && u.email.toLowerCase() !== state.currentUser.email.toLowerCase());
  if (existUser) {
    showToast("Số điện thoại này đã được thành viên khác sử dụng!", "error");
    return;
  }

  const updated = db.updateUser(state.currentUser.email, { name, phone, address });
  state.currentUser = updated;
  
  // Sync session storage
  const isLocal = localStorage.getItem('currentUser');
  if (isLocal) localStorage.setItem('currentUser', JSON.stringify(updated));
  else sessionStorage.setItem('currentUser', JSON.stringify(updated));

  addLog(state.currentUser.email, state.currentUser.role, "Cập nhật hồ sơ", "Cập nhật thông tin tài khoản thành công.");
  showToast("Cập nhật thông tin cá nhân thành công!", "success");
  renderProfilePage();
  updateAuthUI();
}

export function handlePasswordChange(e) {
  e.preventDefault();
  const oldPw = document.getElementById('pw-old').value;
  const newPw = document.getElementById('pw-new').value;
  const confirmPw = document.getElementById('pw-confirm').value;

  const user = db.getUserByEmail(state.currentUser.email);
  
  if (user.password !== oldPw) {
    showToast("Mật khẩu hiện tại không chính xác!", "error");
    return;
  }
  if (newPw.length < 6) {
    showToast("Mật khẩu mới phải tối thiểu 6 ký tự!", "error");
    return;
  }
  if (newPw !== confirmPw) {
    showToast("Xác nhận mật khẩu mới không khớp!", "error");
    return;
  }

  db.updateUser(state.currentUser.email, { password: newPw });
  addLog(state.currentUser.email, state.currentUser.role, "Đổi mật khẩu", "Đổi mật khẩu tài khoản thành công.");
  
  showToast("Thay đổi mật khẩu thành công!", "success");
  document.getElementById('password-change-form').reset();
}

// ---------------- STAFF PORTAL OPERATING CONTROLLERS ----------------
function renderStaffDashboard() {
  const bookings = db.getBookings();
  const rooms = db.getRooms();

  // Stats
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const inuseCount = bookings.filter(b => b.status === 'in-use').length;
  const vacantCount = rooms.filter(r => r.status === 'vacant').length;

  document.getElementById('staff-stat-pending').textContent = pendingCount;
  document.getElementById('staff-stat-inuse').textContent = inuseCount;
  document.getElementById('staff-stat-vacant').textContent = vacantCount;

  renderStaffBookings();
}

export function renderStaffBookings() {
  const searchVal = document.getElementById('staff-search-booking').value.trim().toLowerCase();
  const filterStatus = document.getElementById('staff-filter-status').value;
  
  let bookings = db.getBookings();
  
  // Lọc theo trạng thái
  if (filterStatus !== 'all') {
    bookings = bookings.filter(b => b.status === filterStatus);
  }

  // Lọc theo ô tìm kiếm
  if (searchVal) {
    bookings = bookings.filter(b => 
      b.id.toLowerCase().includes(searchVal) ||
      b.customerName.toLowerCase().includes(searchVal) ||
      b.customerPhone.includes(searchVal)
    );
  }

  // Sắp xếp đơn đặt phòng mới nhất lên trước
  bookings.sort((a,b) => new Date(b.bookingDate) - new Date(a.bookingDate));

  const tbody = document.getElementById('staff-bookings-tbody');
  
  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">Không có đơn đặt phòng nào khớp điều kiện.</td></tr>`;
    return;
  }

  tbody.innerHTML = bookings.map(b => {
    const room = db.getRooms().find(r => r.id === b.roomId);
    return `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>
          <div style="font-weight:600;">${b.customerName}</div>
          <div style="font-size:0.75rem; color:var(--text-muted);">${b.customerPhone}</div>
        </td>
        <td>Phòng ${room ? room.name : '-'} (${b.roomType.toUpperCase()})</td>
        <td style="font-size:0.8rem;">
          ${new Date(b.checkIn).toLocaleDateString('vi-VN')} - ${new Date(b.checkOut).toLocaleDateString('vi-VN')}
        </td>
        <td>${b.total.toLocaleString('vi-VN')}đ</td>
        <td>${getStatusBadge(b.status)}</td>
        <td>
          <button class="btn-primary" onclick="app.openStaffBookingModal('${b.id}')" style="padding:6px 12px; font-size:0.8rem;">
            <i class="fa-solid fa-list-check"></i> Xử Lý
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

export function openStaffBookingModal(bookingId) {
  const b = db.getBookingById(bookingId);
  if (!b) return;

  state.activeStaffBooking = b;

  const room = db.getRooms().find(r => r.id === b.roomId);
  const type = db.getRoomTypes().find(t => t.id === b.roomType);

  document.getElementById('staff-booking-id').textContent = b.id;
  document.getElementById('sb-cust-name').textContent = b.customerName;
  document.getElementById('sb-cust-phone').textContent = b.customerPhone;
  document.getElementById('sb-checkin').textContent = new Date(b.checkIn).toLocaleDateString('vi-VN') + " (14:00)";
  document.getElementById('sb-checkout').textContent = new Date(b.checkOut).toLocaleDateString('vi-VN') + " (12:00)";
  document.getElementById('sb-room-num').textContent = room ? room.name : '-';
  document.getElementById('sb-room-type').textContent = type ? type.vietnameseName : '-';
  document.getElementById('sb-notes').textContent = b.notes || 'Không có';
  document.getElementById('sb-status-badge').innerHTML = getStatusBadge(b.status);

  // Setup staff action boxes based on status
  document.getElementById('staff-action-box').style.display = 'flex';
  
  const boxCheckin = document.getElementById('sb-action-checkin');
  const boxActive = document.getElementById('sb-action-active');
  const boxPending = document.getElementById('sb-action-pending');
  const boxClosed = document.getElementById('sb-action-closed');

  boxCheckin.style.display = 'none';
  boxActive.style.display = 'none';
  boxPending.style.display = 'none';
  boxClosed.style.display = 'none';

  if (b.status === 'pending') {
    boxPending.style.display = 'flex';
  } else if (b.status === 'confirmed') {
    boxCheckin.style.display = 'flex';
    document.getElementById('sb-id-card').value = '';
    document.getElementById('sb-actual-guests').value = b.guests;
  } else if (b.status === 'in-use') {
    boxActive.style.display = 'flex';
    renderStaffBookingServices(b);
  } else {
    boxClosed.style.display = 'block';
  }

  openModal('modal-staff-booking');
}

function renderStaffBookingServices(booking) {
  const container = document.getElementById('sb-services-list');
  const services = booking.services || [];
  
  if (services.length === 0) {
    container.innerHTML = `<p style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Chưa dùng dịch vụ phụ trội nào.</p>`;
  } else {
    container.innerHTML = services.map(s => `
      <div style="display:flex; justify-content:space-between; font-size:0.85rem; padding:4px 0; border-bottom:1px solid rgba(0,0,0,0.05);">
        <span>${s.name} (x${s.qty})</span>
        <span>${(s.price * s.qty).toLocaleString('vi-VN')}đ</span>
      </div>
    `).join('');
  }

  // Populate options for adding new service
  const select = document.getElementById('sb-add-service-select');
  select.innerHTML = db.getServices().map(s => `
    <option value="${s.id}">${s.name} (${s.price.toLocaleString('vi-VN')}đ / ${s.unit})</option>
  `).join('');
  document.getElementById('sb-add-service-qty').value = 1;
}

export function staffConfirmBooking() {
  const b = state.activeStaffBooking;
  if (!b) return;

  const updated = db.updateBooking(b.id, { status: "confirmed" });
  addLog(state.currentUser.email, state.currentUser.role, "Phê duyệt đơn đặt", `Duyệt đơn đặt phòng ${b.id}.`);
  
  // Gửi thông báo đến customer
  db.addNotification(b.customerEmail, "Đơn hàng đã được duyệt", `Đơn đặt phòng ${b.id} đã được xác nhận. Hãy sẵn sàng nhận phòng vào ngày ${new Date(b.checkIn).toLocaleDateString('vi-VN')}.`);

  showToast(`Đã duyệt đơn đặt phòng ${b.id} thành công!`, "success");
  closeModal('modal-staff-booking');
  renderStaffDashboard();
}

export function staffCheckin() {
  const b = state.activeStaffBooking;
  const idCard = document.getElementById('sb-id-card').value.trim();
  const actualGuests = parseInt(document.getElementById('sb-actual-guests').value);

  if (!idCard) {
    showToast("Vui lòng nhập số CCCD/Passport của khách nhận phòng.", "error");
    return;
  }

  const updated = db.updateBooking(b.id, {
    status: "in-use",
    idCardVerified: idCard,
    guestsActual: actualGuests,
    checkinTimeActual: new Date().toISOString()
  });

  addLog(state.currentUser.email, state.currentUser.role, "Check-in khách", `Thực hiện check-in đơn ${b.id}, phòng ${b.roomId}.`);
  
  // Gửi thông báo đến customer
  db.addNotification(b.customerEmail, "Check-in thành công", `Chào mừng bạn đã nhận phòng số ${b.roomId}! Chúc bạn có kỳ lưu trú tuyệt vời.`);

  showToast(`Check-in phòng ${b.roomId} thành công!`, "success");
  closeModal('modal-staff-booking');
  renderStaffDashboard();
}

export function staffAddService() {
  const b = state.activeStaffBooking;
  const svcId = document.getElementById('sb-add-service-select').value;
  const qty = parseInt(document.getElementById('sb-add-service-qty').value);

  if (!svcId || qty < 1) return;

  const servicesList = db.getServices();
  const service = servicesList.find(s => s.id === svcId);
  if (!service) return;

  const currentServices = b.services || [];
  
  // Kiểm tra xem dịch vụ này đã có trong đơn đặt chưa
  const existingIdx = currentServices.findIndex(s => s.id === svcId);
  if (existingIdx !== -1) {
    currentServices[existingIdx].qty += qty;
  } else {
    currentServices.push({
      id: service.id,
      name: service.name,
      price: service.price,
      qty: qty
    });
  }

  // Tính lại tổng cộng tiền (đã bao gồm dịch vụ phát sinh)
  const serviceCharge = currentServices.reduce((sum, s) => sum + (s.price * s.qty), 0);
  
  // Tổng hóa đơn mới = Tổng tiền cũ lúc đặt phòng (đã trừ discount + thuế) + (tiền dịch vụ + thuế dịch vụ?)
  // Để đơn giản: Tổng tiền mới = (tiền phòng * đêm - discount) * 1.1 + tiền dịch vụ (coi như dịch vụ có thuế hay không tùy chính sách, ta cộng trực tiếp)
  const roomNightsPrice = state.activeStaffBooking.total; // total ban đầu của đơn phòng
  // Hoặc tính toán lại từ đầu
  const dbBooking = db.getBookingById(b.id);
  
  // Lưu
  db.updateBooking(b.id, {
    services: currentServices,
    total: dbBooking.total + (service.price * qty) // Cộng dồn trực tiếp
  });

  state.activeStaffBooking = db.getBookingById(b.id);
  
  addLog(state.currentUser.email, state.currentUser.role, "Thêm dịch vụ", `Thêm dịch vụ ${service.name} (x${qty}) vào đơn ${b.id}.`);
  showToast(`Đã thêm dịch vụ vào hóa đơn phòng.`, "success");
  renderStaffBookingServices(state.activeStaffBooking);
}

// Checkout and Invoice printing flow
export function openCheckoutInvoice() {
  const b = state.activeStaffBooking;
  if (!b) return;

  const room = db.getRooms().find(r => r.id === b.roomId);
  const type = db.getRoomTypes().find(t => t.id === b.roomType);

  // Tính số đêm lưu trú thực tế
  const date1 = new Date(b.checkIn);
  const date2 = new Date(b.checkOut);
  const diffTime = Math.abs(date2 - date1);
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  document.getElementById('inv-booking-id').textContent = b.id;
  document.getElementById('inv-date').textContent = new Date().toLocaleDateString('vi-VN');
  
  document.getElementById('inv-cust-name').textContent = b.customerName;
  document.getElementById('inv-cust-phone').textContent = "SĐT: " + b.customerPhone;
  document.getElementById('inv-cust-email').textContent = "Email: " + b.customerEmail;
  
  document.getElementById('inv-room-num').textContent = room ? room.name : '-';
  document.getElementById('inv-room-type').textContent = "Loại phòng: " + (type ? type.vietnameseName : '-');
  document.getElementById('inv-stay-dates').textContent = `${date1.toLocaleDateString('vi-VN')} - ${date2.toLocaleDateString('vi-VN')}`;
  document.getElementById('inv-nights-count').textContent = nights;

  // Render Table
  const tbody = document.getElementById('inv-table-tbody');
  let rowsHtml = '';
  
  // 1. Dòng tiền phòng
  const roomCostTotal = b.roomPrice * nights;
  rowsHtml += `
    <tr>
      <td style="padding:10px;">Tiền thuê phòng hạng ${type ? type.vietnameseName : '-'}</td>
      <td style="padding:10px; text-align:center;">${nights} đêm</td>
      <td style="padding:10px; text-align:right;">${b.roomPrice.toLocaleString('vi-VN')}đ</td>
      <td style="padding:10px; text-align:right;">${roomCostTotal.toLocaleString('vi-VN')}đ</td>
    </tr>
  `;

  // 2. Các dòng dịch vụ phụ trội
  let serviceTotal = 0;
  if (b.services && b.services.length > 0) {
    b.services.forEach(s => {
      const sCost = s.price * s.qty;
      serviceTotal += sCost;
      rowsHtml += `
        <tr>
          <td style="padding:10px;">Dịch vụ: ${s.name}</td>
          <td style="padding:10px; text-align:center;">x${s.qty}</td>
          <td style="padding:10px; text-align:right;">${s.price.toLocaleString('vi-VN')}đ</td>
          <td style="padding:10px; text-align:right;">${sCost.toLocaleString('vi-VN')}đ</td>
        </tr>
      `;
    });
  }

  tbody.innerHTML = rowsHtml;

  // Tính toán hóa đơn
  // Nếu có discount của phòng ban đầu, ta tải về
  // Để thuận tiện: subtotal = tiền phòng + tiền dịch vụ
  const subtotal = roomCostTotal + serviceTotal;
  
  // Tính discount (nếu có sử dụng promo code lúc booking)
  let discount = 0;
  if (b.promoCodeUsed) {
    const promo = db.getPromotionByCode(b.promoCodeUsed);
    if (promo) {
      if (promo.type === 'percent') {
        discount = (roomCostTotal * promo.discount) / 100; // chỉ giảm trên tiền phòng
      } else {
        discount = promo.discount;
      }
    }
  }

  const tax = ((roomCostTotal - discount) * db.getSettings().taxRate) / 100;
  const grandtotal = roomCostTotal - discount + tax + serviceTotal;

  document.getElementById('inv-subtotal').textContent = subtotal.toLocaleString('vi-VN') + 'đ';
  
  const discountRow = document.getElementById('inv-discount-row');
  if (discount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('inv-discount').textContent = `-${discount.toLocaleString('vi-VN')}đ`;
  } else {
    discountRow.style.display = 'none';
  }

  document.getElementById('inv-tax').textContent = tax.toLocaleString('vi-VN') + 'đ';
  document.getElementById('inv-grandtotal').textContent = grandtotal.toLocaleString('vi-VN') + 'đ';
  
  // Đã thanh toán trước
  document.getElementById('inv-paid-before').textContent = b.paidAmount.toLocaleString('vi-VN') + 'đ';
  
  // Còn lại phải thu tại quầy
  const balanceDue = grandtotal - b.paidAmount;
  document.getElementById('inv-balance-due').textContent = balanceDue.toLocaleString('vi-VN') + 'đ';

  closeModal('modal-staff-booking');
  openModal('modal-invoice-sheet');
}

export function printInvoice() {
  window.print();
}

export function staffFinalizeCheckout() {
  const b = state.activeStaffBooking;
  if (!b) return;

  // Lấy tổng hóa đơn đầy đủ từ modal tính toán
  const balanceValStr = document.getElementById('inv-balance-due').textContent.replace('đ','').replace(/,/g,'');
  const balanceDue = parseFloat(balanceValStr) || 0;
  const currentBooking = db.getBookingById(b.id);

  // Cập nhật trạng thái đơn đặt phòng hoàn thành, lưu thời gian trả phòng thực tế
  db.updateBooking(b.id, {
    status: "completed",
    checkoutTimeActual: new Date().toISOString(),
    paidAmount: currentBooking.paidAmount + balanceDue // Đã thu đủ phần còn lại
  });

  addLog(state.currentUser.email, state.currentUser.role, "Check-out khách", `Hoàn tất check-out đơn ${b.id}, phòng ${b.roomId}.`);
  
  // Gửi thông báo đến customer
  db.addNotification(
    b.customerEmail,
    "Cảm ơn quý khách",
    `Giao dịch thanh toán hóa đơn đơn phòng ${b.id} thành công. Cảm ơn bạn đã lựa chọn lưu trú tại Aura Luxury Hotel!`
  );

  closeModal('modal-invoice-sheet');
  showToast(`Đã hoàn tất trả phòng và thanh toán cho đơn ${b.id}!`, "success");
  
  renderStaffDashboard();
}

// Cancellation with detailed rules
export function openCancelModal(bookingId) {
  const b = db.getBookingById(bookingId);
  if (!b) return;

  state.activeStaffBooking = b;

  // Calculate refund fee based on rules:
  // 100% refund if cancelled within 24h of booking date
  // 50% refund if cancelled within 3 days of booking date
  // 0% refund after 3 days
  const now = new Date();
  const bookingDate = new Date(b.bookingDate);
  const diffTime = Math.abs(now - bookingDate);
  const diffHours = diffTime / (1000 * 60 * 60);

  let refundPercent = 0;
  let noticeText = '';

  if (diffHours <= 24) {
    refundPercent = 100;
    noticeText = `Hủy phòng đúng thời hạn cho phép (trong vòng 24 giờ kể từ thời điểm đặt phòng). Quý khách được <strong>Hoàn Trả 100%</strong> số tiền đã cọc (${b.paidAmount.toLocaleString('vi-VN')}đ).`;
  } else if (diffHours <= 72) {
    refundPercent = 50;
    noticeText = `Hủy phòng muộn (trong vòng 3 ngày kể từ thời điểm đặt phòng). Quý khách được <strong>Hoàn Trả 50%</strong> số tiền đã cọc (${(b.paidAmount * 0.5).toLocaleString('vi-VN')}đ). Phạt hủy phòng 50%.`;
  } else {
    refundPercent = 0;
    noticeText = `Hủy phòng quá hạn 3 ngày kể từ thời điểm đặt phòng. Theo chính sách khách sạn, quý khách <strong>Không Được Hoàn Tiền</strong> cọc.`;
  }

  document.getElementById('cancel-refund-notice').innerHTML = noticeText;
  document.getElementById('cancel-reason-input').value = '';

  openModal('modal-cancel-booking');
}

export function openCancelBookingModal() {
  // Triggered from staff checkin modal when rejecting
  closeModal('modal-staff-booking');
  openCancelModal(state.activeStaffBooking.id);
}

export function commitCancelBooking() {
  const reason = document.getElementById('cancel-reason-input').value.trim();
  if (!reason) {
    showToast("Vui lòng cung cấp lý do hủy bỏ đơn đặt phòng.", "error");
    return;
  }

  const b = state.activeStaffBooking;
  
  // Calculate refund percent again
  const now = new Date();
  const bookingDate = new Date(b.bookingDate);
  const diffTime = Math.abs(now - bookingDate);
  const diffHours = diffTime / (1000 * 60 * 60);
  let refundPercent = 0;
  if (diffHours <= 24) refundPercent = 100;
  else if (diffHours <= 72) refundPercent = 50;

  const refundAmount = (b.paidAmount * refundPercent) / 100;

  // Cập nhật trạng thái đặt phòng thành cancelled
  db.updateBooking(b.id, {
    status: "cancelled",
    cancelReason: reason,
    refundAmount: refundAmount,
    paidAmount: b.paidAmount - refundAmount // Điều chỉnh số tiền thực tế giữ lại
  });

  addLog(state.currentUser.email, state.currentUser.role, "Hủy đặt phòng", `Hủy đơn đặt phòng ${b.id}. Lý do: ${reason}. Hoàn tiền: ${refundAmount.toLocaleString('vi-VN')}đ.`);
  
  // Gửi thông báo đến customer
  db.addNotification(
    b.customerEmail,
    "Đơn hàng đã bị hủy",
    `Đơn đặt phòng ${b.id} của bạn đã bị hủy bỏ. Lý do: ${reason}. Số tiền hoàn trả dự kiến: ${refundAmount.toLocaleString('vi-VN')}đ.`
  );

  closeModal('modal-cancel-booking');
  showToast("Đã hủy đơn hàng và xử lý hoàn trả tiền cọc.", "info");

  // Refresh page based on current hash
  const hash = window.location.hash;
  if (hash.includes('staff')) {
    renderStaffDashboard();
  } else {
    renderCustomerDashboard();
  }
}

// ---------------- STAFF ROOM STATE MATRIX CONTROLLER ----------------
function renderStaffMatrix() {
  const rooms = db.getRooms();
  const container = document.getElementById('staff-matrix-grid');
  
  container.innerHTML = rooms.map(r => {
    let statusLabel = 'Còn trống';
    if (r.status === 'booked') statusLabel = 'Đã đặt trước';
    if (r.status === 'in-use') statusLabel = 'Đang lưu trú';
    if (r.status === 'cleaning') statusLabel = 'Cần dọn dẹp';
    if (r.status === 'maintenance') statusLabel = 'Bảo trì sửa';

    return `
      <div class="glass-card matrix-room-card room-status-${r.status}" onclick="app.toggleRoomStatus('${r.id}', '${r.status}')">
        <div class="matrix-room-num">${r.name}</div>
        <div style="font-size:0.75rem; font-weight:600; color:var(--text-muted);">${r.typeInfo.vietnameseName}</div>
        <div style="display:flex; align-items:center; gap:6px; margin-top:4px;">
          <span class="matrix-status-dot"></span>
          <span class="matrix-status-text">${statusLabel}</span>
        </div>
      </div>
    `;
  }).join('');
}

// Allow staff to cycle room status for cleaning/maintenance updates
export function toggleRoomStatus(roomId, currentStatus) {
  // Chỉ nhân viên/admin mới được phép đổi nhanh
  if (!state.currentUser || !['staff', 'admin'].includes(state.currentUser.role)) return;

  const statuses = ['vacant', 'cleaning', 'maintenance'];
  
  // Nếu đang booked hoặc in-use thì không cho đổi bừa bãi (phải thông qua checkin/checkout)
  if (['booked', 'in-use'].includes(currentStatus)) {
    showToast("Phòng đang có lịch thuê hoạt động, vui lòng xử lý tại Bảng điều khiển đặt phòng.", "info");
    return;
  }

  // Tìm index hiện tại và đổi sang trạng thái kế tiếp
  const currIdx = statuses.indexOf(currentStatus);
  const nextStatus = statuses[(currIdx + 1) % statuses.length];

  db.updateRoom(roomId, { status: nextStatus });
  addLog(state.currentUser.email, state.currentUser.role, "Đổi trạng thái phòng", `Đổi phòng ${roomId} sang trạng thái ${nextStatus}.`);
  
  showToast(`Đã cập nhật trạng thái phòng thành công.`, "success");
  renderStaffMatrix();
}

// ---------------- STAFF 14-DAY CALENDAR VIEW ----------------
function renderStaffCalendar() {
  const container = document.getElementById('staff-calendar-container');
  const rooms = db.getRooms();
  const bookings = db.getBookings().filter(b => !['cancelled', 'completed'].includes(b.status));

  // Generate 14 days header starting from today
  const dates = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d);
  }

  // Header cells
  let html = `<div class="calendar-cell calendar-cell-header">Phòng</div>`;
  dates.forEach(d => {
    html += `<div class="calendar-cell calendar-cell-header">${d.getDate()}/${d.getMonth()+1}</div>`;
  });

  // Rows for each room
  rooms.forEach(room => {
    html += `<div class="calendar-row">`;
    html += `<div class="calendar-cell" style="font-weight:700;">Phòng ${room.name}</div>`;
    
    dates.forEach(date => {
      const dateStr = date.toISOString().split('T')[0];
      
      // Tìm xem ngày này có booking nào hoạt động trên phòng này không
      const activeBooking = bookings.find(b => {
        return (b.roomId === room.id && dateStr >= b.checkIn && dateStr < b.checkOut);
      });

      if (activeBooking) {
        let blockClass = 'in-use';
        if (activeBooking.status === 'confirmed') blockClass = ''; // màu booked mặc định
        
        html += `
          <div class="calendar-cell" style="padding:4px;">
            <div class="timeline-booking-bar ${blockClass}" onclick="app.openStaffBookingModal('${activeBooking.id}')" title="Khách: ${activeBooking.customerName}">
              ${activeBooking.id}
            </div>
          </div>
        `;
      } else {
        html += `<div class="calendar-cell" style="color:var(--color-vacant); font-size:0.7rem;"><i class="fa-solid fa-check"></i></div>`;
      }
    });

    html += `</div>`;
  });

  container.innerHTML = html;
}

// ---------------- CUSTOMER SUBMIT REVIEW ----------------
export function openReviewModal(bookingId) {
  const b = db.getBookingById(bookingId);
  if (!b) return;

  // Mượn modal admin để làm form đánh giá tiện lợi
  document.getElementById('crud-modal-title').textContent = `Đánh giá dịch vụ phòng ${b.roomId}`;
  document.getElementById('crud-type').value = 'review';
  document.getElementById('crud-id').value = b.id;

  const fields = document.getElementById('crud-fields-container');
  fields.innerHTML = `
    <div class="form-group">
      <label>Số sao đánh giá (1-5 Sao) *</label>
      <select id="review-stars" required style="padding:10px 14px;">
        <option value="5" selected>5 Sao - Tuyệt vời</option>
        <option value="4">4 Sao - Tốt</option>
        <option value="3">3 Sao - Trung bình</option>
        <option value="2">2 Sao - Kém</option>
        <option value="1">1 Sao - Rất tệ</option>
      </select>
    </div>
    <div class="form-group">
      <label>Bình luận & Góp ý *</label>
      <textarea id="review-comment" rows="4" required placeholder="Chia sẻ trải nghiệm lưu trú của bạn..." style="font-family:inherit; padding:10px 14px;"></textarea>
    </div>
  `;

  openModal('modal-admin-crud');
}

// ---------------- ADMIN ANALYTICS DASHBOARD CONTROLLER ----------------
function renderAdminDashboard() {
  const bookings = db.getBookings();
  const rooms = db.getRooms();
  const users = db.getUsers();

  // 1. Thực thu = sum(paidAmount)
  const totalRevenue = bookings.reduce((sum, b) => sum + b.paidAmount, 0);
  
  // 2. Tỷ lệ lấp đầy = (phòng booked + in-use) / tổng số phòng
  const occupiedCount = rooms.filter(r => ['booked', 'in-use'].includes(r.status)).length;
  const occupancyRate = rooms.length > 0 ? Math.round((occupiedCount / rooms.length) * 100) : 0;

  // 3. Khách hàng
  const customerCount = users.filter(u => u.role === 'customer').length;

  // 4. Số đơn hàng thành công
  const successBookings = bookings.filter(b => ['completed', 'in-use', 'confirmed'].includes(b.status)).length;

  document.getElementById('admin-stat-revenue').textContent = totalRevenue.toLocaleString('vi-VN') + 'đ';
  document.getElementById('admin-stat-occupancy').textContent = occupancyRate + '%';
  document.getElementById('admin-stat-customers').textContent = customerCount;
  document.getElementById('admin-stat-bookings').textContent = successBookings;

  // 5. Khởi tạo biểu đồ ChartJS
  setTimeout(() => {
    initAdminCharts(bookings);
  }, 100);
}

function initAdminCharts(bookings) {
  // Hủy biểu đồ cũ nếu có để tránh lỗi nạp chồng canvas
  if (state.revenueChart) state.revenueChart.destroy();
  if (state.servicesChart) state.servicesChart.destroy();

  // Biểu đồ Doanh thu 6 tháng qua (lấy từ dữ liệu đặt phòng completed/in-use)
  const months = ['Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7'];
  const revenueData = [12000000, 18500000, 15000000, 24000000, 31000000, 0];
  
  // Doanh thu tháng hiện tại (Tháng 7) = tổng tiền các đơn completed/in-use trong tháng 7
  const currentMonthRevenue = bookings
    .filter(b => ['completed', 'in-use'].includes(b.status))
    .reduce((sum, b) => sum + b.paidAmount, 0);
  revenueData[5] = currentMonthRevenue;

  const ctxRev = document.getElementById('chart-revenue-trend').getContext('2d');
  state.revenueChart = new Chart(ctxRev, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'Doanh Thu Thực Thu (VNĐ)',
        data: revenueData,
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.15)',
        tension: 0.4,
        fill: true,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--text-main').trim() } }
      },
      scales: {
        y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: 'rgba(128,128,128,0.8)' } },
        x: { grid: { display: false }, ticks: { color: 'rgba(128,128,128,0.8)' } }
      }
    }
  });

  // Biểu đồ Tròn: Phân chia doanh thu từ dịch vụ phát sinh
  const serviceRevenue = {};
  bookings.forEach(b => {
    if (b.services && b.services.length > 0) {
      b.services.forEach(s => {
        serviceRevenue[s.name] = (serviceRevenue[s.name] || 0) + (s.price * s.qty);
      });
    }
  });

  const serviceLabels = Object.keys(serviceRevenue);
  const serviceData = Object.values(serviceRevenue);

  const ctxSvc = document.getElementById('chart-services-share').getContext('2d');
  state.servicesChart = new Chart(ctxSvc, {
    type: 'doughnut',
    data: {
      labels: serviceLabels.length > 0 ? serviceLabels : ['Chưa có dịch vụ'],
      datasets: [{
        data: serviceData.length > 0 ? serviceData : [1],
        backgroundColor: ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#cbd5e1']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--text-main').trim() } }
      }
    }
  });
}

// ---------------- ADMIN CRUD ROOMS & TYPES CONTROLLERS ----------------
function renderAdminRooms() {
  // Render Room Types Table
  const roomTypes = db.getRoomTypes();
  const typesTbody = document.getElementById('admin-roomtypes-tbody');
  typesTbody.innerHTML = roomTypes.map(rt => `
    <tr>
      <td><strong>${rt.id.toUpperCase()}</strong></td>
      <td>${rt.vietnameseName} (${rt.name})</td>
      <td>${rt.price.toLocaleString('vi-VN')}đ</td>
      <td>${rt.capacity} người</td>
      <td>${rt.beds}</td>
      <td>${rt.size} m²</td>
      <td>
        <div style="display:flex; gap:8px;">
          <button class="btn-secondary" onclick="app.openAdminCrudModal('room-type', '${rt.id}')" style="padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-pen-to-square"></i> Sửa</button>
          <button class="btn-primary" onclick="app.deleteAdminItem('room-type', '${rt.id}')" style="background:var(--color-maintenance); border-color:var(--color-maintenance); padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-trash"></i> Xóa</button>
        </div>
      </td>
    </tr>
  `).join('');

  // Render Rooms Table
  const rooms = db.getRooms();
  const roomsTbody = document.getElementById('admin-rooms-tbody');
  roomsTbody.innerHTML = rooms.map(r => `
    <tr>
      <td><strong>Room ${r.name}</strong></td>
      <td>${r.type.toUpperCase()}</td>
      <td>${r.typeInfo ? r.typeInfo.vietnameseName : '-'}</td>
      <td>${r.typeInfo ? r.typeInfo.price.toLocaleString('vi-VN') + 'đ' : '-'}</td>
      <td>${getStatusBadge(r.status)}</td>
      <td>
        <div style="display:flex; gap:8px;">
          <button class="btn-secondary" onclick="app.openAdminCrudModal('room', '${r.id}')" style="padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-pen-to-square"></i> Sửa</button>
          <button class="btn-primary" onclick="app.deleteAdminItem('room', '${r.id}')" style="background:var(--color-maintenance); border-color:var(--color-maintenance); padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-trash"></i> Xóa</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ---------------- ADMIN CRUD SERVICES CONTROLLER ----------------
function renderAdminServices() {
  const services = db.getServices();
  const tbody = document.getElementById('admin-services-tbody');
  tbody.innerHTML = services.map(s => `
    <tr>
      <td><strong>${s.id}</strong></td>
      <td>${s.name}</td>
      <td>${s.price.toLocaleString('vi-VN')}đ</td>
      <td>${s.unit}</td>
      <td>
        <div style="display:flex; gap:8px;">
          <button class="btn-secondary" onclick="app.openAdminCrudModal('service', '${s.id}')" style="padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-pen-to-square"></i> Sửa</button>
          <button class="btn-primary" onclick="app.deleteAdminItem('service', '${s.id}')" style="background:var(--color-maintenance); border-color:var(--color-maintenance); padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-trash"></i> Xóa</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ---------------- ADMIN CRUD USERS CONTROLLER ----------------
function renderAdminUsers() {
  const searchVal = document.getElementById('admin-search-user').value.trim().toLowerCase();
  let users = db.getUsers();

  if (searchVal) {
    users = users.filter(u => 
      u.name.toLowerCase().includes(searchVal) ||
      u.email.toLowerCase().includes(searchVal) ||
      u.phone.includes(searchVal)
    );
  }

  const tbody = document.getElementById('admin-users-tbody');
  tbody.innerHTML = users.map(u => `
    <tr>
      <td><img src="${u.avatar}" style="width:36px; height:36px; border-radius:50%; background:var(--primary-glow);" alt="Avatar"></td>
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td>${u.phone}</td>
      <td style="text-transform:uppercase; font-size:0.8rem; font-weight:600;">${u.role}</td>
      <td>
        <span class="status-badge ${u.status === 'active' ? 'status-active' : 'status-locked'}">
          ${u.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
        </span>
      </td>
      <td>
        <div style="display:flex; gap:8px;">
          ${u.role !== 'admin' ? `
            <button class="btn-secondary" onclick="app.toggleUserLock('${u.email}', '${u.status}')" style="padding:6px 12px; font-size:0.8rem;">
              <i class="fa-solid ${u.status === 'active' ? 'fa-user-slash' : 'fa-user-check'}"></i> ${u.status === 'active' ? 'Khóa' : 'Mở khóa'}
            </button>
          ` : ''}
          <button class="btn-primary" onclick="app.resetUserPassword('${u.email}')" style="background:var(--accent); border-color:var(--accent); padding:6px 12px; font-size:0.8rem;"><i class="fa-solid fa-key"></i> Reset PW</button>
        </div>
      </td>
    </tr>
  `).join('');
}

export function toggleUserLock(email, status) {
  const nextStatus = status === 'active' ? 'locked' : 'active';
  db.updateUser(email, { status: nextStatus });
  
  addLog(state.currentUser.email, state.currentUser.role, "Đổi trạng thái thành viên", `Đổi trạng thái tài khoản ${email} thành ${nextStatus}.`);
  showToast("Cập nhật trạng thái thành viên thành công.", "success");
  renderAdminUsers();
}

export function resetUserPassword(email) {
  // Đặt lại mật khẩu mặc định là 123456
  db.updateUser(email, { password: "123456" });
  addLog(state.currentUser.email, state.currentUser.role, "Khôi phục mật khẩu", `Đóng vai trò reset mật khẩu tài khoản ${email} về 123456.`);
  showToast(`Đã reset mật khẩu của ${email} về mặc định "123456".`, "success");
}

// ---------------- ADMIN SETTINGS & SYSTEM LOGS CONTROLLERS ----------------
function renderAdminSettings() {
  const settings = db.getSettings();
  
  document.getElementById('settings-hotel-name').value = settings.hotelName;
  document.getElementById('settings-address').value = settings.address;
  document.getElementById('settings-phone').value = settings.phone;
  document.getElementById('settings-email').value = settings.email;
  document.getElementById('settings-checkin').value = settings.checkinTime;
  document.getElementById('settings-checkout').value = settings.checkoutTime;
  document.getElementById('settings-tax').value = settings.taxRate;
  document.getElementById('settings-refund-rules').value = settings.refundRules;
}

export function handleSettingsUpdate(e) {
  e.preventDefault();
  
  const hotelName = document.getElementById('settings-hotel-name').value.trim();
  const address = document.getElementById('settings-address').value.trim();
  const phone = document.getElementById('settings-phone').value.trim();
  const email = document.getElementById('settings-email').value.trim();
  const checkinTime = document.getElementById('settings-checkin').value;
  const checkoutTime = document.getElementById('settings-checkout').value;
  const taxRate = parseInt(document.getElementById('settings-tax').value);
  const refundRules = document.getElementById('settings-refund-rules').value.trim();

  db.updateSettings({
    hotelName, address, phone, email, checkinTime, checkoutTime, taxRate, refundRules
  });

  addLog(state.currentUser.email, state.currentUser.role, "Cập nhật hệ thống", "Cấu hình lại các tham số cài đặt của khách sạn.");
  showToast("Cập nhật cấu hình hệ thống thành công!", "success");
  renderAdminSettings();
}

function renderAdminLogs() {
  const logs = db.getLogs();
  const tbody = document.getElementById('admin-logs-tbody');
  
  tbody.innerHTML = logs.map(l => `
    <tr>
      <td style="font-size:0.8rem; color:var(--text-muted);">${new Date(l.timestamp).toLocaleString('vi-VN')}</td>
      <td><strong>${l.username}</strong></td>
      <td style="text-transform:uppercase; font-size:0.75rem;">${l.role}</td>
      <td><span style="font-weight:600; color:var(--primary);">${l.action}</span></td>
      <td style="font-size:0.85rem; color:var(--text-muted);">${l.details}</td>
    </tr>
  `).join('');
}

export function clearAuditLogs() {
  const confirmClean = confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử thao tác hệ thống?");
  if (confirmClean) {
    const data = JSON.parse(localStorage.getItem('hotel_booking_system_db'));
    data.logs = [];
    localStorage.setItem('hotel_booking_system_db', JSON.stringify(data));
    showToast("Đã dọn dẹp các lịch sử logs.", "info");
    renderAdminLogs();
  }
}

// ---------------- ADMIN CRUD OPERATION DIALOG MODAL ----------------
export function openAdminCrudModal(type, itemId = '') {
  document.getElementById('crud-type').value = type;
  document.getElementById('crud-id').value = itemId;

  const container = document.getElementById('crud-fields-container');
  let title = 'Thêm';

  if (type === 'room-type') {
    const rt = itemId ? db.getRoomTypes().find(t => t.id === itemId) : null;
    title = rt ? 'Chỉnh sửa loại phòng' : 'Thêm loại phòng mới';
    container.innerHTML = `
      <div class="form-group">
        <label>Mã loại phòng (Chữ viết tắt) *</label>
        <input type="text" id="rt-id" required placeholder="Ví dụ: vip, std" ${rt ? 'readonly' : ''} value="${rt ? rt.id : ''}">
      </div>
      <div class="form-group">
        <label>Tên Hạng Phòng (Tiếng Việt) *</label>
        <input type="text" id="rt-vietnameseName" required placeholder="Phòng Tiêu Chuẩn" value="${rt ? rt.vietnameseName : ''}">
      </div>
      <div class="form-group">
        <label>Tên Hạng Phòng (Tiếng Anh)</label>
        <input type="text" id="rt-name" required placeholder="Standard Room" value="${rt ? rt.name : ''}">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div class="form-group">
          <label>Đơn Giá (Mỗi đêm) *</label>
          <input type="number" id="rt-price" required placeholder="500000" value="${rt ? rt.price : ''}">
        </div>
        <div class="form-group">
          <label>Sức Chứa (Tối đa) *</label>
          <input type="number" id="rt-capacity" required placeholder="2" value="${rt ? rt.capacity : ''}">
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div class="form-group">
          <label>Cơ Cấu Giường *</label>
          <input type="text" id="rt-beds" required placeholder="1 Giường Đôi" value="${rt ? rt.beds : ''}">
        </div>
        <div class="form-group">
          <label>Diện Tích (m²) *</label>
          <input type="number" id="rt-size" required placeholder="25" value="${rt ? rt.size : ''}">
        </div>
      </div>
      <div class="form-group">
        <label>Mô tả chi tiết phòng *</label>
        <textarea id="rt-description" required rows="3" style="font-family:inherit;">${rt ? rt.description : ''}</textarea>
      </div>
      <div class="form-group">
        <label>Tiện Nghi (Phân tách bằng dấu phẩy) *</label>
        <input type="text" id="rt-amenities" required placeholder="Wifi, Điều hòa, Minibar..." value="${rt ? rt.amenities.join(', ') : ''}">
      </div>
    `;
  } else if (type === 'room') {
    const r = itemId ? db.getRooms().find(rm => rm.id === itemId) : null;
    title = r ? 'Chỉnh sửa thông tin phòng' : 'Thêm phòng mới vào hệ thống';
    const roomTypes = db.getRoomTypes();
    container.innerHTML = `
      <div class="form-group">
        <label>Mã số phòng (Số phòng hiển thị) *</label>
        <input type="text" id="r-name" required placeholder="Ví dụ: 101, 202" value="${r ? r.name : ''}">
      </div>
      <div class="form-group">
        <label>Hạng loại phòng trực thuộc *</label>
        <select id="r-type" required style="padding:10px 14px;">
          ${roomTypes.map(t => `<option value="${t.id}" ${r && r.type === t.id ? 'selected' : ''}>${t.vietnameseName} (${t.id.toUpperCase()})</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Trạng Thái Hiện Tại *</label>
        <select id="r-status" required style="padding:10px 14px;">
          <option value="vacant" ${r && r.status === 'vacant' ? 'selected' : ''}>Còn trống</option>
          <option value="booked" ${r && r.status === 'booked' ? 'selected' : ''}>Đã đặt trước</option>
          <option value="in-use" ${r && r.status === 'in-use' ? 'selected' : ''}>Đang lưu trú</option>
          <option value="cleaning" ${r && r.status === 'cleaning' ? 'selected' : ''}>Đang dọn dẹp</option>
          <option value="maintenance" ${r && r.status === 'maintenance' ? 'selected' : ''}>Đang bảo trì</option>
        </select>
      </div>
    `;
  } else if (type === 'service') {
    const s = itemId ? db.getServices().find(sv => sv.id === itemId) : null;
    title = s ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ phát sinh mới';
    container.innerHTML = `
      <div class="form-group">
        <label>Tên dịch vụ phụ trợ *</label>
        <input type="text" id="s-name" required placeholder="Ví dụ: Buffet Sáng" value="${s ? s.name : ''}">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div class="form-group">
          <label>Đơn Giá (VNĐ) *</label>
          <input type="number" id="s-price" required placeholder="150000" value="${s ? s.price : ''}">
        </div>
        <div class="form-group">
          <label>Đơn vị tính *</label>
          <input type="text" id="s-unit" required placeholder="Người/Ngày, Kg, Lượt" value="${s ? s.unit : ''}">
        </div>
      </div>
    `;
  } else if (type === 'user') {
    title = 'Thêm Tài Khoản Nhân Viên / Quản Lý';
    container.innerHTML = `
      <div class="form-group">
        <label>Họ và Tên Nhân viên *</label>
        <input type="text" id="u-name" required placeholder="Nguyễn Văn B">
      </div>
      <div class="form-group">
        <label>Địa chỉ Email *</label>
        <input type="email" id="u-email" required placeholder="nhanvien2@gmail.com">
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
        <div class="form-group">
          <label>Số Điện Thoại *</label>
          <input type="tel" id="u-phone" required placeholder="0987654321">
        </div>
        <div class="form-group">
          <label>Mật Khẩu *</label>
          <input type="password" id="u-password" required placeholder="Tối thiểu 6 ký tự">
        </div>
      </div>
      <div class="form-group">
        <label>Phân quyền chức vụ hệ thống *</label>
        <select id="u-role" required style="padding:10px 14px;">
          <option value="staff" selected>Nhân Viên Phục Vụ (Staff)</option>
          <option value="admin">Quản lý Khách sạn (Admin)</option>
        </select>
      </div>
    `;
  }

  document.getElementById('crud-modal-title').textContent = title;
  openModal('modal-admin-crud');
}

export function handleCrudSubmit(e) {
  e.preventDefault();
  const type = document.getElementById('crud-type').value;
  const id = document.getElementById('crud-id').value;

  if (type === 'room-type') {
    const rtId = document.getElementById('rt-id').value.trim().toLowerCase();
    const vietnameseName = document.getElementById('rt-vietnameseName').value.trim();
    const name = document.getElementById('rt-name').value.trim();
    const price = parseInt(document.getElementById('rt-price').value);
    const capacity = parseInt(document.getElementById('rt-capacity').value);
    const beds = document.getElementById('rt-beds').value.trim();
    const size = parseInt(document.getElementById('rt-size').value);
    const description = document.getElementById('rt-description').value.trim();
    
    // Xử lý tiện nghi
    const amenities = document.getElementById('rt-amenities').value
      .split(',')
      .map(am => am.trim())
      .filter(am => am.length > 0);

    const roomTypeData = {
      id: rtId, vietnameseName, name, price, capacity, beds, size, description, amenities,
      images: [rtId + "1", rtId + "2"],
      policy: "Miễn phí hủy phòng trước 24 giờ nhận phòng."
    };

    if (id) {
      db.updateRoomType(id, roomTypeData);
      addLog(state.currentUser.email, state.currentUser.role, "Sửa loại phòng", `Sửa thông tin loại phòng ${id}.`);
      showToast("Cập nhật hạng loại phòng thành công.", "success");
    } else {
      if (db.getRoomTypes().some(t => t.id === rtId)) {
        showToast("Mã loại phòng này đã tồn tại!", "error");
        return;
      }
      db.addRoomType(roomTypeData);
      addLog(state.currentUser.email, state.currentUser.role, "Thêm loại phòng", `Thêm loại phòng ${rtId} mới.`);
      showToast("Thêm hạng loại phòng mới thành công.", "success");
    }
    renderAdminRooms();

  } else if (type === 'room') {
    const rName = document.getElementById('r-name').value.trim();
    const rType = document.getElementById('r-type').value;
    const rStatus = document.getElementById('r-status').value;

    if (id) {
      db.updateRoom(id, { name: rName, type: rType, status: rStatus });
      addLog(state.currentUser.email, state.currentUser.role, "Sửa phòng", `Sửa phòng ${rName}.`);
      showToast("Cập nhật thông tin phòng thành công.", "success");
    } else {
      const newId = "R" + rName;
      if (db.getRooms().some(r => r.name === rName)) {
        showToast("Số phòng này đã tồn tại!", "error");
        return;
      }
      db.addRoom({ id: newId, name: rName, type: rType, status: rStatus });
      addLog(state.currentUser.email, state.currentUser.role, "Thêm phòng", `Thêm phòng số ${rName} mới.`);
      showToast("Thêm số phòng mới thành công.", "success");
    }
    renderAdminRooms();

  } else if (type === 'service') {
    const sName = document.getElementById('s-name').value.trim();
    const sPrice = parseInt(document.getElementById('s-price').value);
    const sUnit = document.getElementById('s-unit').value.trim();

    if (id) {
      db.updateService(id, { name: sName, price: sPrice, unit: sUnit });
      addLog(state.currentUser.email, state.currentUser.role, "Sửa dịch vụ", `Cập nhật dịch vụ ${sName}.`);
      showToast("Cập nhật thông tin dịch vụ thành công.", "success");
    } else {
      db.addService({ name: sName, price: sPrice, unit: sUnit });
      addLog(state.currentUser.email, state.currentUser.role, "Thêm dịch vụ", `Thêm dịch vụ ${sName} mới.`);
      showToast("Thêm dịch vụ mới thành công.", "success");
    }
    renderAdminServices();

  } else if (type === 'user') {
    const uName = document.getElementById('u-name').value.trim();
    const uEmail = document.getElementById('u-email').value.trim();
    const uPhone = document.getElementById('u-phone').value.trim();
    const uPw = document.getElementById('u-password').value;
    const uRole = document.getElementById('u-role').value;

    if (db.getUserByEmail(uEmail)) {
      showToast("Địa chỉ Email này đã tồn tại trên hệ thống!", "error");
      return;
    }
    if (uPw.length < 6) {
      showToast("Mật khẩu phải từ 6 ký tự!", "error");
      return;
    }

    db.createUser({
      name: uName, email: uEmail, phone: uPhone, password: uPw, role: uRole
    });

    addLog(state.currentUser.email, state.currentUser.role, "Tạo tài khoản", `Tạo tài khoản ${uRole} mới: ${uEmail}.`);
    showToast(`Đã thêm thành viên ${uName} với vai trò ${uRole.toUpperCase()}.`, "success");
    renderAdminUsers();

  } else if (type === 'review' && id) {
    const stars = parseInt(document.getElementById('review-stars').value);
    const comment = document.getElementById('review-comment').value.trim();

    const booking = db.getBookingById(id);
    if (!booking) return;

    db.addReview({
      bookingId: booking.id,
      customerName: state.currentUser.name,
      customerEmail: state.currentUser.email,
      roomType: booking.roomType,
      roomId: booking.roomId,
      stars,
      comment
    });

    addLog(state.currentUser.email, state.currentUser.role, "Đánh giá dịch vụ", `Đánh giá đơn phòng ${booking.id} đạt ${stars} sao.`);
    showToast("Gửi đánh giá và cảm nhận thành công! Xin chân thành cảm ơn bạn.", "success");
    
    // Refresh
    renderCustomerDashboard();
  }

  closeModal('modal-admin-crud');
}

export function deleteAdminItem(type, id) {
  const confirmDel = confirm(`Bạn có chắc chắn muốn xóa mục này khỏi cơ sở dữ liệu?`);
  if (!confirmDel) return;

  if (type === 'room-type') {
    db.deleteRoomType(id);
    addLog(state.currentUser.email, state.currentUser.role, "Xóa loại phòng", `Xóa loại phòng ${id}.`);
    renderAdminRooms();
  } else if (type === 'room') {
    db.deleteRoom(id);
    addLog(state.currentUser.email, state.currentUser.role, "Xóa phòng", `Xóa phòng ${id}.`);
    renderAdminRooms();
  } else if (type === 'service') {
    db.deleteService(id);
    addLog(state.currentUser.email, state.currentUser.role, "Xóa dịch vụ", `Xóa dịch vụ ${id}.`);
    renderAdminServices();
  }
  showToast("Đã xóa đối tượng thành công.", "info");
}

// Expose exports to window scope for easy HTML onclick triggers
window.app = {
  logout,
  toggleAuthCard,
  handleLogin,
  handleRegister,
  clearNotifications,
  filterRooms,
  resetRoomFilters,
  toggleFav,
  calculateBookingEstimate,
  applyPromoCode,
  handleBookingSubmit,
  commitBooking,
  showBookingDetails,
  openCancelModal,
  openReviewModal,
  handleProfileUpdate,
  handlePasswordChange,
  openStaffBookingModal,
  staffConfirmBooking,
  staffCheckin,
  staffAddService,
  openCheckoutInvoice,
  printInvoice,
  staffFinalizeCheckout,
  commitCancelBooking,
  toggleRoomStatus,
  openAdminCrudModal,
  handleCrudSubmit,
  deleteAdminItem,
  toggleUserLock,
  resetUserPassword,
  handleSettingsUpdate,
  clearAuditLogs,
  handleContact,
  closeModal
};
