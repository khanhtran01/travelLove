# Hướng Dẫn Cài Đặt & Cấu Hình TravelMemories (Neon PostgreSQL)

Dự án sử dụng **Next.js 15 App Router**, **Neon Serverless PostgreSQL (Drizzle ORM)** và **Cloudinary**.

---

## 1. Tạo Database trên Neon

1. Truy cập [Neon Console](https://console.neon.tech/) và đăng nhập/tạo tài khoản.
2. Tạo project mới (ví dụ: `travel-memories`).
3. Trong giao diện project, vào tab **SQL Editor**.
4. Mở file `scripts/setup-neon.sql` trong dự án này, copy toàn bộ nội dung và dán vào Neon SQL Editor rồi nhấn **Run** để khởi tạo các bảng (`users`, `trips`, `itinerary_items`, `expenses`, `media`, `trip_shared_with`).
5. Quay lại trang **Dashboard** của Neon, copy chuỗi **Connection String** (dạng `postgresql://...`).

---

## 2. Cấu hình biến môi trường

Tạo file `.env.local` ở thư mục gốc của dự án và điền các thông tin:

```env
# Neon Connection String
DATABASE_URL=postgresql://neondb_owner:password@ep-xyz.neon.tech/neondb?sslmode=require

# JWT Secret (chuỗi ngẫu nhiên từ 32 ký tự trở lên)
JWT_SECRET=travel_memories_secret_key_2026_super_secure_random

# Cloudinary (Lấy từ https://cloudinary.com/console)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# (Tùy chọn) Giá vàng SJC
NEXT_PUBLIC_API_KEY_SJC=your_sjc_api_key
```

---

## 3. Khởi chạy ứng dụng

```bash
# Cài đặt thư viện
npm install

# Chạy ở môi trường phát triển
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

---

## 4. Các tính năng chính
- **Đăng ký / Đăng nhập**: Tự động mã hóa mật khẩu an toàn với bcrypt và lưu session trong HTTP-only JWT Cookie.
- **Dashboard Quản trị**: Thống kê tổng chuyến đi, chi phí, thư viện ảnh và biểu đồ chi tiêu.
- **Chuyến đi (Trips)**: Lên lịch trình, quản lý hoạt động theo ngày, chi phí ước tính và thực tế.
- **Chi tiêu (Expenses)**: Quản lý và phân loại các khoản chi (ăn uống, đi lại, khách sạn...).
- **Thư viện ảnh/video (Media)**: Tải ảnh/video lên Cloudinary và hiển thị chế độ 3D Dome Gallery.
- **Hồ sơ & Đổi mật khẩu**: Cập nhật thông tin tài khoản trực tiếp trong trang Cài đặt.
