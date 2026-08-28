import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { tripSharedWith } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { getTripWithUserRole } from "@/lib/auth/trip-access"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; memberId: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id, memberId } = await params

  try {
    const { hasAccess, trip, isOwner } = await getTripWithUserRole(id, user.id)
    if (!hasAccess || !trip) {
      return NextResponse.json({ error: "Chuyến đi không tồn tại" }, { status: 404 })
    }

    // Check member record
    const [targetMember] = await db
      .select()
      .from(tripSharedWith)
      .where(and(eq(tripSharedWith.id, memberId), eq(tripSharedWith.trip_id, id)))
      .limit(1)

    if (!targetMember) {
      return NextResponse.json({ error: "Không tìm thấy thành viên này" }, { status: 404 })
    }

    // Allow deletion if current user is owner OR if the member is removing themselves (leave trip)
    if (!isOwner && targetMember.user_id !== user.id) {
      return NextResponse.json(
        { error: "Bạn không có quyền xóa thành viên này" },
        { status: 403 }
      )
    }

    await db.delete(tripSharedWith).where(eq(tripSharedWith.id, memberId))

    return NextResponse.json({ success: true, message: "Đã xóa thành viên khỏi chuyến đi" })
  } catch (error: any) {
    console.error("DELETE /api/trips/[id]/members/[memberId] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
