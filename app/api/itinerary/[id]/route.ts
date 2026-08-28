import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { itineraryItems, trips } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"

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
    // Find item and verify ownership through trips
    const [existing] = await db
      .select({
        id: itineraryItems.id,
        trip_id: itineraryItems.trip_id,
        user_id: trips.user_id,
      })
      .from(itineraryItems)
      .innerJoin(trips, eq(itineraryItems.trip_id, trips.id))
      .where(and(eq(itineraryItems.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!existing) {
      return NextResponse.json({ error: "Item not found or unauthorized" }, { status: 404 })
    }

    const updateData: any = {}
    if (json.location_name !== undefined) updateData.location_name = json.location_name
    if (json.day_number !== undefined) updateData.day_number = Number(json.day_number)
    if (json.time !== undefined) updateData.time = json.time
    if (json.address !== undefined) updateData.address = json.address
    if (json.activity_type !== undefined) updateData.activity_type = json.activity_type
    if (json.notes !== undefined) updateData.notes = json.notes
    if (json.estimated_cost !== undefined) updateData.estimated_cost = json.estimated_cost?.toString()
    if (json.actual_cost !== undefined) updateData.actual_cost = json.actual_cost?.toString()
    if (json.order_index !== undefined) updateData.order_index = Number(json.order_index)

    const [updated] = await db
      .update(itineraryItems)
      .set(updateData)
      .where(eq(itineraryItems.id, id))
      .returning()

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error("PUT /api/itinerary/[id] error:", error)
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
    const [existing] = await db
      .select({
        id: itineraryItems.id,
        trip_id: itineraryItems.trip_id,
      })
      .from(itineraryItems)
      .innerJoin(trips, eq(itineraryItems.trip_id, trips.id))
      .where(and(eq(itineraryItems.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!existing) {
      return NextResponse.json({ error: "Item not found or unauthorized" }, { status: 404 })
    }

    await db.delete(itineraryItems).where(eq(itineraryItems.id, id))

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("DELETE /api/itinerary/[id] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
