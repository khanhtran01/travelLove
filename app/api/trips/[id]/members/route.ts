import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { tripSharedWith, users, trips } from "@/lib/db/schema"
import { eq, and, desc } from "drizzle-orm"
import { getTripWithUserRole } from "@/lib/auth/trip-access"

// GET: list all members of a trip
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const { hasAccess, trip, isOwner, role } = await getTripWithUserRole(id, user.id)
    if (!hasAccess || !trip) {
      return NextResponse.json({ error: "Không tìm thấy chuyến đi hoặc bạn không có quyền truy cập" }, { status: 404 })
    }

    // Get owner info
    const [owner] = await db
      .select({
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
      })
      .from(users)
      .where(eq(users.id, trip.user_id))
      .limit(1)

    // Get shared members
    const members = await db
      .select({
        id: tripSharedWith.id,
        user_id: tripSharedWith.user_id,
        role: tripSharedWith.role,
        created_at: tripSharedWith.created_at,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
      })
      .from(tripSharedWith)
      .innerJoin(users, eq(tripSharedWith.user_id, users.id))
      .where(eq(tripSharedWith.trip_id, id))
      .orderBy(desc(tripSharedWith.created_at))

    return NextResponse.json({
      owner,
      members,
      currentUserRole: role,
      isOwner,
    })
  } catch (error: any) {
    console.error("GET /api/trips/[id]/members error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// POST: Add a new member by email
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const { hasAccess, trip, isOwner } = await getTripWithUserRole(id, user.id)
    if (!hasAccess || !trip) {
      return NextResponse.json({ error: "Chuyến đi không tồn tại" }, { status: 404 })
    }

    if (!isOwner) {
      return NextResponse.json(
        { error: "Chỉ người tạo chuyến đi (Chủ sở hữu) mới có quyền thêm thành viên" },
        { status: 403 }
      )
    }

    const { email, role = "editor" } = await request.json()

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Vui lòng nhập địa chỉ email hợp lệ" }, { status: 400 })
    }

    const cleanEmail = email.toLowerCase().trim()

    // 1. Find the target user in the system
    const [targetUser] = await db
      .select({
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        avatar_url: users.avatar_url,
      })
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1)

    if (!targetUser) {
      return NextResponse.json(
        {
          error: `Không tìm thấy tài khoản với email "${cleanEmail}". Người ấy cần đăng ký tài khoản TravelMemories trước khi được mời nhé!`,
        },
        { status: 404 }
      )
    }

    // 2. Check if trying to add the owner
    if (targetUser.id === trip.user_id) {
      return NextResponse.json(
        { error: "Người này đã là Chủ sở hữu của chuyến đi rồi!" },
        { status: 400 }
      )
    }

    // 3. Check if already shared with this user
    const [alreadyShared] = await db
      .select({ id: tripSharedWith.id })
      .from(tripSharedWith)
      .where(and(eq(tripSharedWith.trip_id, id), eq(tripSharedWith.user_id, targetUser.id)))
      .limit(1)

    if (alreadyShared) {
      // Update role
      await db
        .update(tripSharedWith)
        .set({ role })
        .where(eq(tripSharedWith.id, alreadyShared.id))

      return NextResponse.json({
        success: true,
        message: "Đã cập nhật quyền của thành viên",
        member: {
          id: alreadyShared.id,
          user_id: targetUser.id,
          role,
          email: targetUser.email,
          full_name: targetUser.full_name,
          avatar_url: targetUser.avatar_url,
        },
      })
    }

    // 4. Add new member
    const [newShared] = await db
      .insert(tripSharedWith)
      .values({
        trip_id: id,
        user_id: targetUser.id,
        role,
      })
      .returning()

    return NextResponse.json({
      success: true,
      message: "Đã thêm thành viên vào chuyến đi thành công!",
      member: {
        id: newShared.id,
        user_id: targetUser.id,
        role: newShared.role,
        email: targetUser.email,
        full_name: targetUser.full_name,
        avatar_url: targetUser.avatar_url,
      },
    })
  } catch (error: any) {
    console.error("POST /api/trips/[id]/members error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
