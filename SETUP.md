
# Hướng Dẫn Cài Đặt & Sử Dụng Travel Memories

## 1. Cài đặt Môi trường (Environment Variables)

Đảm bảo file `.env.local` đã đầy đủ các thông tin sau:

```env
# Supabase (Lấy từ Project Settings -> API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key

# Cloudinary (Lấy từ Cloudinary Dashboard)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## 2. Thiết lập Database

Để ứng dụng hoạt động, bạn cần tạo các bảng trong Supabase:

1.  Truy cập **Supabase Dashboard** -> **SQL Editor**.
2.  Mở file `supabase/schema.sql` trong dự án này.
3.  Copy toàn bộ nội dung và Paste vào SQL Editor trên Supabase.
4.  Nhấn **Run** để tạo bảng.

## 3. Khắc phục lỗi: Không nhận được Email Xác nhận

Mặc định, Supabase yêu cầu xác thực email mới cho phép đăng nhập. Trong quá trình phát triển (Localhost), việc gửi email có thể bị chậm hoặc vào Spam.

**Giải pháp nhanh nhất cho Môi trường Dev:**

1.  Truy cập **Supabase Dashboard**.
2.  Vào mục **Authentication** -> **Providers** -> **Email**.
3.  **Tắt** tùy chọn **Confirm email** (Enable Email Confirmations -> Off).
4.  Nhấn **Save**.

Sau khi tắt, bạn có thể đăng ký tài khoản mới và đăng nhập được ngay mà không cần check mail.

*(Lưu ý: Nếu bạn đã đăng ký trước khi tắt, bạn có thể vào mục **Users** trong Dashboard và chọn **Confirm User** thủ công cho tài khoản đó)*.

### Giải pháp thay thế: Tạo tài khoản thủ công (Khuyên dùng nếu gặp lỗi)

Nếu bạn gặp lỗi `over_email_send_rate_limit` hoặc không muốn thao tác đăng ký phức tạp:

1.  Vào **Supabase Dashboard** -> **Authentication** -> **Users**.
2.  Nhấn **Add User** (góc trên bên phải).
3.  Nhập Email và Password tùy ý.
4.  Tích chọn **Auto Confirm User?**.
5.  Nhấn **Create User**.
6.  Quay lại trang đăng nhập (`/login`) và sử dụng tài khoản vừa tạo.

## 4. Chạy Ứng Dụng

```bash
npm run dev
```

Truy cập: `http://localhost:3000`

- **Landing Page**: Trang chủ giới thiệu.
- **Dashboard**: `http://localhost:3000/dashboard` (Yêu cầu đăng nhập).
- **Đăng ký**: `http://localhost:3000/register`.

## 5. Xử lý Lỗi Routing (Nếu gặp)

Nếu bạn gặp lỗi conflict giữa trang chủ và dashboard, hệ thống đã tự động dọn dẹp file thừa. Cấu trúc đúng hiện tại là:
- `app/page.tsx`: Trang chủ (Landing).
- `app/(dashboard)/dashboard/page.tsx`: Trang Dashboard chính.
