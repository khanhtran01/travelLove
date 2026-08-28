import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, verifyPassword, hashPassword } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { current_password, new_password } = await request.json()

    if (!current_password || !new_password) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới" },
        { status: 400 }
      )
    }

    if (new_password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu mới phải có ít nhất 6 ký tự" },
        { status: 400 }
      )
    }

    // Get user with password hash
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1)

    if (!dbUser || !dbUser.password_hash) {
      return NextResponse.json(
        { error: "Không tìm thấy thông tin tài khoản" },
        { status: 400 }
      )
    }

    const isMatch = await verifyPassword(current_password, dbUser.password_hash)
    if (!isMatch) {
      return NextResponse.json(
        { error: "Mật khẩu hiện tại không chính xác" },
        { status: 400 }
      )
    }

    const newHash = await hashPassword(new_password)

    await db
      .update(users)
      .set({ password_hash: newHash, updated_at: new Date() })
      .where(eq(users.id, user.id))

    return NextResponse.json({ success: true, message: "Đổi mật khẩu thành công" })
  } catch (error: any) {
    console.error("PUT /api/user/password error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
