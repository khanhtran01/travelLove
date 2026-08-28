import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, createSession } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { full_name, avatar_url } = await request.json()

    const updateData: any = {
      updated_at: new Date(),
    }
    if (full_name !== undefined) updateData.full_name = full_name
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, user.id))
      .returning({
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
      })

    // Refresh session cookie
    await createSession(updatedUser)

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error: any) {
    console.error("PUT /api/user/profile error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
