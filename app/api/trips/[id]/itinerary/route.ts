import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { itineraryItems, trips } from "@/lib/db/schema"
import { eq, and, asc } from "drizzle-orm"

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
    // Check if trip belongs to user
    const [trip] = await db
      .select({ id: trips.id })
      .from(trips)
      .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    const items = await db
      .select()
      .from(itineraryItems)
      .where(eq(itineraryItems.trip_id, id))
      .orderBy(asc(itineraryItems.day_number), asc(itineraryItems.order_index), asc(itineraryItems.time))

    return NextResponse.json(items)
  } catch (error: any) {
    console.error("GET /api/trips/[id]/itinerary error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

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
    const [trip] = await db
      .select({ id: trips.id })
      .from(trips)
      .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    const json = await request.json()

    const [newItem] = await db
      .insert(itineraryItems)
      .values({
        trip_id: id,
        day_number: Number(json.day_number) || 1,
        time: json.time || null,
        location_name: json.location_name,
        address: json.address || null,
        latitude: json.latitude ? json.latitude.toString() : null,
        longitude: json.longitude ? json.longitude.toString() : null,
        activity_type: json.activity_type || "sightseeing",
        notes: json.notes || null,
        estimated_cost: json.estimated_cost ? json.estimated_cost.toString() : "0",
        actual_cost: json.actual_cost ? json.actual_cost.toString() : "0",
        duration_minutes: json.duration_minutes ? Number(json.duration_minutes) : null,
        order_index: json.order_index ? Number(json.order_index) : Math.floor(Date.now() / 1000),
      })
      .returning()

    return NextResponse.json(newItem)
  } catch (error: any) {
    console.error("POST /api/trips/[id]/itinerary error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
