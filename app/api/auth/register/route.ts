import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { hashPassword, createSession } from "@/lib/auth/session"

export async function POST(request: NextRequest) {
  try {
    const { email, password, full_name } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Vui lòng cung cấp email và mật khẩu" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu phải có ít nhất 6 ký tự" },
        { status: 400 }
      )
    }

    const cleanEmail = email.toLowerCase().trim()

    // Check if email already exists
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1)

    if (existing) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký tài khoản" },
        { status: 409 }
      )
    }

    const password_hash = await hashPassword(password)

    const [newUser] = await db
      .insert(users)
      .values({
        email: cleanEmail,
        password_hash,
        full_name: full_name || cleanEmail.split("@")[0],
      })
      .returning({
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
      })

    // Create session for immediate auto-login
    await createSession(newUser)

    return NextResponse.json({
      success: true,
      user: newUser,
    })
  } catch (error: any) {
    console.error("Register error:", error)
    return NextResponse.json(
      { error: error.message || "Đã có lỗi xảy ra khi đăng ký" },
      { status: 500 }
    )
  }
}
