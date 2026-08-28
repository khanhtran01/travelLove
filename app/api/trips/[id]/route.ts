import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { trips } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getTripWithUserRole } from "@/lib/auth/trip-access"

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
    const { hasAccess, trip } = await getTripWithUserRole(id, user.id)

    if (!hasAccess || !trip) {
      return NextResponse.json({ error: "Trip not found or unauthorized" }, { status: 404 })
    }

    return NextResponse.json(trip)
  } catch (error: any) {
    console.error("GET /api/trips/[id] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const json = await request.json()

  try {
    const { hasAccess, canEdit } = await getTripWithUserRole(id, user.id)

    if (!hasAccess) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    if (!canEdit) {
      return NextResponse.json({ error: "Bạn chỉ có quyền xem chuyến đi này" }, { status: 403 })
    }

    const updateData: any = {
      updated_at: new Date(),
    }

    if (json.title !== undefined) updateData.title = json.title
    if (json.destination !== undefined) updateData.destination = json.destination
    if (json.start_date !== undefined) updateData.start_date = json.start_date
    if (json.end_date !== undefined) updateData.end_date = json.end_date
    if (json.description !== undefined) updateData.description = json.description
    if (json.total_budget !== undefined) updateData.total_budget = json.total_budget?.toString()
    if (json.cover_image_url !== undefined) updateData.cover_image_url = json.cover_image_url
    if (json.status !== undefined) updateData.status = json.status

    const [updatedTrip] = await db
      .update(trips)
      .set(updateData)
      .where(eq(trips.id, id))
      .returning()

    return NextResponse.json(updatedTrip)
  } catch (error: any) {
    console.error("PUT /api/trips/[id] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const { isOwner } = await getTripWithUserRole(id, user.id)

    if (!isOwner) {
      return NextResponse.json(
        { error: "Chỉ chủ sở hữu mới có quyền xóa chuyến đi này" },
        { status: 403 }
      )
    }

    await db.delete(trips).where(eq(trips.id, id))

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("DELETE /api/trips/[id] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
