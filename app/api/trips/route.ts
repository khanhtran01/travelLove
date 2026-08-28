import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { trips } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"

export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userTrips = await db
      .select()
      .from(trips)
      .where(eq(trips.user_id, user.id))
      .orderBy(desc(trips.start_date))

    return NextResponse.json(userTrips)
  } catch (error: any) {
    console.error("GET /api/trips error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const json = await request.json()

    const [newTrip] = await db
      .insert(trips)
      .values({
        user_id: user.id,
        title: json.title,
        destination: json.destination,
        start_date: json.start_date,
        end_date: json.end_date,
        description: json.description || null,
        total_budget: json.total_budget?.toString() || "0",
        cover_image_url: json.cover_image_url || null,
        status: json.status || "planning",
      })
      .returning()

    return NextResponse.json(newTrip)
  } catch (error: any) {
    console.error("POST /api/trips error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
