import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { media, trips } from "@/lib/db/schema"
import { eq, and, desc } from "drizzle-orm"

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
    const [trip] = await db
      .select({ id: trips.id })
      .from(trips)
      .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 })
    }

    const tripMedia = await db
      .select()
      .from(media)
      .where(eq(media.trip_id, id))
      .orderBy(desc(media.uploaded_at))

    return NextResponse.json(tripMedia)
  } catch (error: any) {
    console.error("GET /api/trips/[id]/media error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
