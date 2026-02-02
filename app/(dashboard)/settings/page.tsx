import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { User, Bell, Lock, Palette } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cài đặt</h1>
        <p className="text-muted-foreground">
          Quản lý tài khoản và tùy chọn của bạn
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <CardTitle>Thông tin tài khoản</CardTitle>
            </div>
            <CardDescription>
              Thông tin cá nhân và email của bạn
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Tên hiển thị</label>
              <p className="text-sm text-muted-foreground">
                {user.user_metadata?.full_name || 'Chưa cập nhật'}
              </p>
            </div>
            <Button variant="outline" asChild>
              <a href="/profile">Chỉnh sửa hồ sơ</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              <CardTitle>Bảo mật</CardTitle>
            </div>
            <CardDescription>
              Quản lý mật khẩu và bảo mật tài khoản
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Mật khẩu</label>
              <p className="text-sm text-muted-foreground">••••••••</p>
            </div>
            <Button variant="outline" disabled>
              Đổi mật khẩu (Sắp có)
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <CardTitle>Thông báo</CardTitle>
            </div>
            <CardDescription>
              Cấu hình thông báo và nhắc nhở
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Thông báo email</p>
                <p className="text-sm text-muted-foreground">
                  Nhận email về chuyến đi sắp tới
                </p>
              </div>
              <Button variant="outline" size="sm" disabled>
                Bật (Sắp có)
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              <CardTitle>Giao diện</CardTitle>
            </div>
            <CardDescription>
              Tùy chỉnh giao diện ứng dụng
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Chế độ tối</p>
                <p className="text-sm text-muted-foreground">
                  Tự động theo hệ thống
                </p>
              </div>
              <Button variant="outline" size="sm" disabled>
                Tùy chỉnh (Sắp có)
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Vùng nguy hiểm</CardTitle>
            <CardDescription>
              Các hành động không thể hoàn tác
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" disabled>
              Xóa tài khoản (Sắp có)
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
