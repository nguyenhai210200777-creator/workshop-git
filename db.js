// Mock Database System using localStorage for State Persistence

const DB_KEY = 'hotel_booking_system_db';

const defaultData = {
  settings: {
    hotelName: "Aura Luxury Hotel & Spa",
    address: "123 Đường Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh",
    phone: "028 3829 1234",
    email: "contact@aurahotel.com",
    checkinTime: "14:00",
    checkoutTime: "12:00",
    taxRate: 10, // 10% VAT
    refundRules: "Hủy trước 24h nhận 100% hoàn tiền. Hủy trong vòng 3 ngày nhận 50%. Quá 3 ngày không hoàn tiền."
  },
  users: [
    {
      id: "U001",
      email: "quanly@gmail.com",
      password: "123456",
      name: "Nguyễn Quản Lý",
      role: "admin",
      phone: "0901234567",
      status: "active",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=admin"
    },
    {
      id: "U002",
      email: "nhanvien@gmail.com",
      password: "123456",
      name: "Trần Nhân Viên",
      role: "staff",
      phone: "0909876543",
      status: "active",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=staff"
    },
    {
      id: "U003",
      email: "khachhang@gmail.com",
      password: "123456",
      name: "Lê Khách Hàng",
      role: "customer",
      phone: "0987654321",
      address: "Hà Nội",
      status: "active",
      favorites: ["R201", "R501"],
      notifications: [
        { id: "N1", title: "Chào mừng bạn!", content: "Chúc mừng bạn đã tạo tài khoản thành công tại Aura Luxury Hotel.", date: "2026-07-20T10:00:00Z", read: false },
        { id: "N2", title: "Đặt phòng thành công", content: "Đơn đặt phòng B1001 của bạn đã được chuyển sang trạng thái Đang sử dụng.", date: "2026-07-22T14:15:00Z", read: true }
      ],
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=customer"
    },
    {
      id: "U004",
      email: "customer2@gmail.com",
      password: "123456",
      name: "Phạm Văn A",
      role: "customer",
      phone: "0912345678",
      address: "Đà Nẵng",
      status: "active",
      favorites: [],
      notifications: [
        { id: "N3", title: "Xác nhận đặt phòng", content: "Yêu cầu đặt phòng B1002 của bạn đã được xác nhận thành công.", date: "2026-07-24T09:30:00Z", read: false }
      ],
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=customer2"
    }
  ],
  roomTypes: [
    {
      id: "std",
      name: "Standard Room",
      vietnameseName: "Phòng Tiêu Chuẩn",
      price: 500000,
      capacity: 2,
      beds: "1 Giường Đôi",
      size: 25,
      description: "Phòng Standard ấm cúng, thiết kế trang nhã với đầy đủ trang thiết bị cơ bản. Lý tưởng cho khách đi công tác hoặc du lịch ngắn ngày.",
      amenities: ["Wifi tốc độ cao", "Điều hòa nhiệt độ", "Tivi truyền hình cáp", "Máy sấy tóc", "Nước suối miễn phí"],
      policy: "Miễn phí hủy phòng trước 24 giờ nhận phòng.",
      images: ["std1", "std2"]
    },
    {
      id: "dlx",
      name: "Deluxe Room",
      vietnameseName: "Phòng Sang Trọng",
      price: 800000,
      capacity: 2,
      beds: "1 Giường King lớn",
      size: 35,
      description: "Phòng Deluxe mang đến không gian rộng rãi, trang nhã cùng ban công lớn hướng phố tuyệt đẹp. Thích hợp cho kỳ nghỉ lãng mạn của các cặp đôi.",
      amenities: ["Wifi tốc độ cao", "Điều hòa nhiệt độ", "Tivi thông minh 50 inch", "Minibar tiện lợi", "Ban công ngắm cảnh", "Bồn tắm nằm", "Máy pha cà phê"],
      policy: "Miễn phí hủy phòng trước 24 giờ nhận phòng.",
      images: ["dlx1", "dlx2"]
    },
    {
      id: "sui",
      name: "Suite Room",
      vietnameseName: "Phòng Thượng Hạng",
      price: 1500000,
      capacity: 3,
      beds: "1 Giường Super King",
      size: 50,
      description: "Được thiết kế tinh tế với phòng khách và phòng ngủ riêng biệt, phòng Suite mang lại sự thoải mái tối đa cùng các dịch vụ VIP đi kèm.",
      amenities: ["Wifi tốc độ cao", "Điều hòa nhiệt độ", "2 Smart Tivi", "Minibar đầy đủ", "Ban công ngắm sông", "Bồn tắm Jacuzzi", "Két sắt an toàn", "Dịch vụ trà chiều miễn phí"],
      policy: "Miễn phí hủy phòng trước 48 giờ nhận phòng.",
      images: ["sui1", "sui2"]
    },
    {
      id: "fam",
      name: "Family Suite",
      vietnameseName: "Phòng Gia Đình",
      price: 1200000,
      capacity: 4,
      beds: "2 Giường Đôi lớn",
      size: 45,
      description: "Không gian hoàn hảo cho cả gia đình. Thiết kế tiện lợi kết nối khu vực chung, giúp gia đình bạn vừa riêng tư vừa gắn kết trong chuyến đi.",
      amenities: ["Wifi tốc độ cao", "Điều hòa nhiệt độ", "Tivi thông minh", "Minibar & tủ lạnh mini", "Khu tiếp khách rộng", "Lò vi sóng", "Bộ dụng cụ pha trà/cà phê"],
      policy: "Miễn phí hủy phòng trước 24 giờ nhận phòng.",
      images: ["fam1", "fam2"]
    },
    {
      id: "vip",
      name: "Presidential VIP",
      vietnameseName: "Phòng Tổng Thống VIP",
      price: 3000000,
      capacity: 2,
      beds: "1 Giường Super King Hoàng Gia",
      size: 80,
      description: "Kiệt tác nghỉ dưỡng xa hoa hàng đầu. Sở hữu tầm nhìn 360 độ ôm trọn thành phố, phòng tắm sục Jacuzzi đôi cao cấp và dịch vụ quản gia túc trực 24/7.",
      amenities: ["Wifi tốc độ cao", "Điều hòa nhiệt độ thông minh", "Tivi 4K OLED 75 inch", "Hầm rượu mini", "Quầy bar riêng", "Ban công kính panorama", "Phòng tắm sục Jacuzzi đôi", "Quản gia phục vụ riêng", "Xe đưa đón sân bay miễn phí"],
      policy: "Miễn phí hủy phòng trước 48 giờ nhận phòng.",
      images: ["vip1", "vip2"]
    }
  ],
  rooms: [
    { id: "R101", type: "std", name: "101", status: "vacant" },
    { id: "R102", type: "std", name: "102", status: "vacant" },
    { id: "R103", type: "std", name: "103", status: "cleaning" },
    { id: "R201", type: "dlx", name: "201", status: "vacant" },
    { id: "R202", type: "dlx", name: "202", status: "booked" },
    { id: "R203", type: "dlx", name: "203", status: "in-use" },
    { id: "R301", type: "sui", name: "301", status: "vacant" },
    { id: "R302", type: "sui", name: "302", status: "booked" },
    { id: "R401", type: "fam", name: "401", status: "vacant" },
    { id: "R402", type: "fam", name: "402", status: "in-use" },
    { id: "R501", type: "vip", name: "501", status: "vacant" },
    { id: "R502", type: "vip", name: "502", status: "maintenance" }
  ],
  services: [
    { id: "bf", name: "Buffet Sáng", price: 150000, unit: "Người/Ngày" },
    { id: "ld", name: "Giặt Là", price: 50000, unit: "Kg" },
    { id: "sp", name: "Dịch Vụ Spa", price: 350000, unit: "Lượt" },
    { id: "ap", name: "Đưa Đón Sân Bay", price: 400000, unit: "Lượt" },
    { id: "mb", name: "Minibar uống nước", price: 25000, unit: "Chai/Lon" }
  ],
  promotions: [
    { code: "WELCOME10", discount: 10, type: "percent", description: "Giảm 10% cho khách hàng mới đặt phòng lần đầu", active: true, minSpend: 0 },
    { code: "SUMMER25", discount: 25, type: "percent", description: "Giảm 25% cho các đơn hàng có giá trị trên 2,000,000đ", active: true, minSpend: 2000000 },
    { code: "FIXED100", discount: 100000, type: "fixed", description: "Giảm trực tiếp 100,000đ cho mọi đơn đặt phòng", active: true, minSpend: 500000 }
  ],
  bookings: [
    {
      id: "B1001",
      customerEmail: "khachhang@gmail.com",
      customerName: "Lê Khách Hàng",
      customerPhone: "0987654321",
      roomId: "R203",
      roomType: "dlx",
      checkIn: "2026-07-22",
      checkOut: "2026-07-26",
      roomPrice: 800000,
      guests: 2,
      total: 3275000, // (800000 * 4) + service (bf*2 + mb*3) = 3200000 + 300000 + 75000 = 3575000 - discount? Wait, let's keep totals simple
      status: "in-use",
      services: [
        { id: "bf", name: "Buffet Sáng", price: 150000, qty: 2 },
        { id: "mb", name: "Minibar uống nước", price: 25000, qty: 3 }
      ],
      paidAmount: 3275000,
      bookingDate: "2026-07-20T10:15:00Z",
      notes: "Yêu cầu phòng không hút thuốc và tầng cao.",
      cancelReason: "",
      checkinTimeActual: "2026-07-22T13:45:00Z",
      checkoutTimeActual: ""
    },
    {
      id: "B1002",
      customerEmail: "customer2@gmail.com",
      customerName: "Phạm Văn A",
      customerPhone: "0912345678",
      roomId: "R402",
      roomType: "fam",
      checkIn: "2026-07-24",
      checkOut: "2026-07-28",
      roomPrice: 1200000,
      guests: 4,
      total: 4800000,
      status: "in-use",
      services: [],
      paidAmount: 2400000, // Thanh toán một phần
      bookingDate: "2026-07-22T08:30:00Z",
      notes: "Đoàn có người già, xin bố trí phòng gần thang máy.",
      cancelReason: "",
      checkinTimeActual: "2026-07-24T14:10:00Z",
      checkoutTimeActual: ""
    },
    {
      id: "B1003",
      customerEmail: "khachhang@gmail.com",
      customerName: "Lê Khách Hàng",
      customerPhone: "0987654321",
      roomId: "R202",
      roomType: "dlx",
      checkIn: "2026-07-26",
      checkOut: "2026-07-29",
      roomPrice: 800000,
      guests: 2,
      total: 2400000,
      status: "confirmed",
      services: [],
      paidAmount: 0,
      bookingDate: "2026-07-24T15:20:00Z",
      notes: "",
      cancelReason: ""
    },
    {
      id: "B1004",
      customerEmail: "customer2@gmail.com",
      customerName: "Phạm Văn A",
      customerPhone: "0912345678",
      roomId: "R302",
      roomType: "sui",
      checkIn: "2026-07-28",
      checkOut: "2026-07-30",
      roomPrice: 1500000,
      guests: 2,
      total: 3000000,
      status: "pending",
      services: [],
      paidAmount: 0,
      bookingDate: "2026-07-25T11:05:00Z",
      notes: "",
      cancelReason: ""
    },
    {
      id: "B1005",
      customerEmail: "khachhang@gmail.com",
      customerName: "Lê Khách Hàng",
      customerPhone: "0987654321",
      roomId: "R101",
      roomType: "std",
      checkIn: "2026-07-15",
      checkOut: "2026-07-18",
      roomPrice: 500000,
      guests: 1,
      total: 1600000, // 3 đêm = 1500000 + 2 giặt là (100000)
      status: "completed",
      services: [
        { id: "ld", name: "Giặt Là", price: 50000, qty: 2 }
      ],
      paidAmount: 1600000,
      bookingDate: "2026-07-10T14:00:00Z",
      notes: "",
      cancelReason: "",
      checkinTimeActual: "2026-07-15T14:15:00Z",
      checkoutTimeActual: "2026-07-18T11:30:00Z",
      isReviewed: true
    },
    {
      id: "B1006",
      customerEmail: "khachhang@gmail.com",
      customerName: "Lê Khách Hàng",
      customerPhone: "0987654321",
      roomId: "R102",
      roomType: "std",
      checkIn: "2026-07-01",
      checkOut: "2026-07-05",
      roomPrice: 500000,
      guests: 2,
      total: 2000000,
      status: "completed",
      services: [],
      paidAmount: 2000000,
      bookingDate: "2026-06-25T09:00:00Z",
      notes: "",
      cancelReason: "",
      checkinTimeActual: "2026-07-01T14:05:00Z",
      checkoutTimeActual: "2026-07-05T12:00:00Z",
      isReviewed: false
    }
  ],
  reviews: [
    {
      id: "REV001",
      bookingId: "B1005",
      customerName: "Lê Khách Hàng",
      customerEmail: "khachhang@gmail.com",
      roomType: "std",
      roomId: "R101",
      stars: 5,
      comment: "Phòng 101 rất ấm cúng và sạch sẽ, dọn phòng sạch hàng ngày. Dịch vụ giặt là nhanh chóng. Nhân viên tiếp tân vô cùng thân thiện!",
      date: "2026-07-18T12:00:00Z"
    }
  ],
  logs: [
    { id: "L1", timestamp: "2026-07-25T08:00:00Z", username: "quanly@gmail.com", role: "admin", action: "Đăng nhập", details: "Đăng nhập hệ thống quản lý thành công." },
    { id: "L2", timestamp: "2026-07-25T09:15:00Z", username: "nhanvien@gmail.com", role: "staff", action: "Đăng nhập", details: "Đăng nhập hệ thống nhân viên thành công." },
    { id: "L3", timestamp: "2026-07-25T11:05:00Z", username: "customer2@gmail.com", role: "customer", action: "Đặt phòng", details: "Tạo đơn đặt phòng B1004 mới." }
  ]
};

// Initialize localStorage DB
export function initDB() {
  if (!localStorage.getItem(DB_KEY)) {
    localStorage.setItem(DB_KEY, JSON.stringify(defaultData));
  }
}

// Fetch all database records
export function getDB() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEY));
}

// Save database state
export function saveDB(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

// System logging helper
export function addLog(username, role, action, details) {
  const db = getDB();
  const newLog = {
    id: "L" + Date.now(),
    timestamp: new Date().toISOString(),
    username,
    role,
    action,
    details
  };
  db.logs.unshift(newLog); // Mới nhất lên đầu
  saveDB(db);
}

// Room Type Managers
export const db = {
  getSettings: () => getDB().settings,
  updateSettings: (newSettings) => {
    const data = getDB();
    data.settings = { ...data.settings, ...newSettings };
    saveDB(data);
  },

  // Users Auth and CRUD
  getUsers: () => getDB().users,
  getUserByEmail: (email) => getDB().users.find(u => u.email.toLowerCase() === email.toLowerCase()),
  createUser: (user) => {
    const data = getDB();
    const newUser = {
      id: "U" + Date.now(),
      favorites: [],
      notifications: [
        { id: "N" + Date.now(), title: "Chào mừng thành viên mới!", content: `Cảm ơn ${user.name} đã đăng ký tài khoản.`, date: new Date().toISOString(), read: false }
      ],
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`,
      status: "active",
      ...user
    };
    data.users.push(newUser);
    saveDB(data);
    return newUser;
  },
  updateUser: (email, updatedFields) => {
    const data = getDB();
    const index = data.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updatedFields };
      saveDB(data);
      return data.users[index];
    }
    return null;
  },

  // Room Types
  getRoomTypes: () => getDB().roomTypes,
  updateRoomType: (id, updatedFields) => {
    const data = getDB();
    const idx = data.roomTypes.findIndex(rt => rt.id === id);
    if (idx !== -1) {
      data.roomTypes[idx] = { ...data.roomTypes[idx], ...updatedFields };
      saveDB(data);
      return data.roomTypes[idx];
    }
    return null;
  },
  addRoomType: (roomType) => {
    const data = getDB();
    data.roomTypes.push(roomType);
    saveDB(data);
  },
  deleteRoomType: (id) => {
    const data = getDB();
    data.roomTypes = data.roomTypes.filter(rt => rt.id !== id);
    saveDB(data);
  },

  // Rooms
  getRooms: () => {
    const data = getDB();
    // Gắn thêm thông tin roomType vào từng phòng để tiện hiển thị
    return data.rooms.map(room => {
      const typeInfo = data.roomTypes.find(rt => rt.id === room.type);
      return { ...room, typeInfo };
    });
  },
  updateRoom: (id, updatedFields) => {
    const data = getDB();
    const idx = data.rooms.findIndex(r => r.id === id);
    if (idx !== -1) {
      data.rooms[idx] = { ...data.rooms[idx], ...updatedFields };
      saveDB(data);
      return data.rooms[idx];
    }
    return null;
  },
  addRoom: (room) => {
    const data = getDB();
    data.rooms.push(room);
    saveDB(data);
  },
  deleteRoom: (id) => {
    const data = getDB();
    data.rooms = data.rooms.filter(r => r.id !== id);
    saveDB(data);
  },

  // Services
  getServices: () => getDB().services,
  addService: (svc) => {
    const data = getDB();
    data.services.push({ id: "S" + Date.now(), ...svc });
    saveDB(data);
  },
  updateService: (id, updatedFields) => {
    const data = getDB();
    const idx = data.services.findIndex(s => s.id === id);
    if (idx !== -1) {
      data.services[idx] = { ...data.services[idx], ...updatedFields };
      saveDB(data);
    }
  },
  deleteService: (id) => {
    const data = getDB();
    data.services = data.services.filter(s => s.id !== id);
    saveDB(data);
  },

  // Promotions
  getPromotions: () => getDB().promotions,
  getPromotionByCode: (code) => getDB().promotions.find(p => p.code.toUpperCase() === code.toUpperCase() && p.active),
  addPromotion: (promo) => {
    const data = getDB();
    data.promotions.push(promo);
    saveDB(data);
  },
  updatePromotion: (code, updatedFields) => {
    const data = getDB();
    const idx = data.promotions.findIndex(p => p.code.toUpperCase() === code.toUpperCase());
    if (idx !== -1) {
      data.promotions[idx] = { ...data.promotions[idx], ...updatedFields };
      saveDB(data);
    }
  },
  deletePromotion: (code) => {
    const data = getDB();
    data.promotions = data.promotions.filter(p => p.code.toUpperCase() !== code.toUpperCase());
    saveDB(data);
  },

  // Bookings
  getBookings: () => getDB().bookings,
  getBookingById: (id) => getDB().bookings.find(b => b.id === id),
  createBooking: (bookingData) => {
    const data = getDB();
    const newBooking = {
      id: "B" + (1000 + data.bookings.length + 1),
      bookingDate: new Date().toISOString(),
      services: [],
      paidAmount: 0,
      cancelReason: "",
      notes: "",
      ...bookingData
    };
    data.bookings.push(newBooking);
    
    // Cập nhật trạng thái phòng thành 'booked'
    const roomIdx = data.rooms.findIndex(r => r.id === bookingData.roomId);
    if (roomIdx !== -1) {
      data.rooms[roomIdx].status = 'booked';
    }

    saveDB(data);
    return newBooking;
  },
  updateBooking: (id, updatedFields) => {
    const data = getDB();
    const idx = data.bookings.findIndex(b => b.id === id);
    if (idx !== -1) {
      const prevBooking = data.bookings[idx];
      const newBooking = { ...prevBooking, ...updatedFields };
      data.bookings[idx] = newBooking;

      // Đồng bộ trạng thái phòng dựa trên trạng thái đặt phòng
      const roomIdx = data.rooms.findIndex(r => r.id === newBooking.roomId);
      if (roomIdx !== -1) {
        if (newBooking.status === 'in-use') {
          data.rooms[roomIdx].status = 'in-use';
        } else if (['completed', 'cancelled'].includes(newBooking.status)) {
          // Sau khi hoàn thành thì chuyển phòng sang cần dọn dẹp
          if (newBooking.status === 'completed') {
            data.rooms[roomIdx].status = 'cleaning';
          } else {
            data.rooms[roomIdx].status = 'vacant';
          }
        }
      }

      saveDB(data);
      return newBooking;
    }
    return null;
  },

  // Reviews
  getReviews: () => getDB().reviews,
  addReview: (review) => {
    const data = getDB();
    const newReview = {
      id: "REV" + Date.now(),
      date: new Date().toISOString(),
      ...review
    };
    data.reviews.push(newReview);

    // Đánh dấu đơn đặt phòng đã review
    const bIdx = data.bookings.findIndex(b => b.id === review.bookingId);
    if (bIdx !== -1) {
      data.bookings[bIdx].isReviewed = true;
    }

    saveDB(data);
    return newReview;
  },

  // Logs
  getLogs: () => getDB().logs,

  // Favorites & Alerts for Customers
  toggleFavorite: (email, roomId) => {
    const data = getDB();
    const uIdx = data.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (uIdx !== -1) {
      let favorites = data.users[uIdx].favorites || [];
      if (favorites.includes(roomId)) {
        favorites = favorites.filter(id => id !== roomId);
      } else {
        favorites.push(roomId);
      }
      data.users[uIdx].favorites = favorites;
      saveDB(data);
      return favorites;
    }
    return [];
  },

  addNotification: (email, title, content) => {
    const data = getDB();
    const uIdx = data.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (uIdx !== -1) {
      const newNotif = {
        id: "N" + Date.now(),
        title,
        content,
        date: new Date().toISOString(),
        read: false
      };
      if (!data.users[uIdx].notifications) data.users[uIdx].notifications = [];
      data.users[uIdx].notifications.unshift(newNotif);
      saveDB(data);
      return newNotif;
    }
    return null;
  },

  markNotificationsRead: (email) => {
    const data = getDB();
    const uIdx = data.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (uIdx !== -1 && data.users[uIdx].notifications) {
      data.users[uIdx].notifications.forEach(n => n.read = true);
      saveDB(data);
    }
  }
};
