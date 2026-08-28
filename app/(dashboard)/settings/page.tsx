import { getCurrentUser } from "@/lib/auth/session"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { User, Bell, Lock, Palette } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import ChangePasswordForm from "@/components/profile/ChangePasswordForm"

export default async function SettingsPage() {
  const user = await getCurrentUser()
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

      <div className="grid gap-6 max-w-3xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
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
                {user.full_name || "Chưa cập nhật"}
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/profile">Chỉnh sửa hồ sơ</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              <CardTitle>Bảo mật & Mật khẩu</CardTitle>
            </div>
            <CardDescription>
              Quản lý mật khẩu đăng nhập vào ứng dụng
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ChangePasswordForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              <CardTitle>Giao diện</CardTitle>
            </div>
            <CardDescription>
              Tùy chỉnh giao diện hiển thị
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Chế độ giao diện</p>
                <p className="text-sm text-muted-foreground">
                  Giao diện sáng / tối tự động thích ứng với hệ thống
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
