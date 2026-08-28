import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { expenses, trips, itineraryItems } from "@/lib/db/schema"
import { eq, and, desc, sql } from "drizzle-orm"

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

    const tripExpenses = await db
      .select({
        id: expenses.id,
        trip_id: expenses.trip_id,
        itinerary_item_id: expenses.itinerary_item_id,
        category: expenses.category,
        amount: expenses.amount,
        currency: expenses.currency,
        description: expenses.description,
        date: expenses.date,
        paid_by: expenses.paid_by,
        receipt_image_url: expenses.receipt_image_url,
        created_at: expenses.created_at,
        location_name: itineraryItems.location_name,
      })
      .from(expenses)
      .leftJoin(itineraryItems, eq(expenses.itinerary_item_id, itineraryItems.id))
      .where(eq(expenses.trip_id, id))
      .orderBy(desc(expenses.date))

    return NextResponse.json(tripExpenses)
  } catch (error: any) {
    console.error("GET /api/trips/[id]/expenses error:", error)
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

    const [newExpense] = await db
      .insert(expenses)
      .values({
        trip_id: id,
        itinerary_item_id: json.itinerary_item_id || null,
        category: json.category,
        amount: json.amount ? json.amount.toString() : "0",
        currency: json.currency || "VND",
        description: json.description || null,
        date: json.date,
        paid_by: json.paid_by || "Cùng trả",
        receipt_image_url: json.receipt_image_url || null,
      })
      .returning()

    // Update actual_cost in trips table
    const [costResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)` })
      .from(expenses)
      .where(eq(expenses.trip_id, id))

    await db
      .update(trips)
      .set({ actual_cost: costResult.total, updated_at: new Date() })
      .where(eq(trips.id, id))

    return NextResponse.json(newExpense)
  } catch (error: any) {
    console.error("POST /api/trips/[id]/expenses error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
