import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/session"
import { db } from "@/lib/db"
import { expenses, trips } from "@/lib/db/schema"
import { eq, and, sql } from "drizzle-orm"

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
    const [existing] = await db
      .select({
        id: expenses.id,
        trip_id: expenses.trip_id,
      })
      .from(expenses)
      .innerJoin(trips, eq(expenses.trip_id, trips.id))
      .where(and(eq(expenses.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!existing) {
      return NextResponse.json({ error: "Expense not found or unauthorized" }, { status: 404 })
    }

    const updateData: any = {}
    if (json.category !== undefined) updateData.category = json.category
    if (json.amount !== undefined) updateData.amount = json.amount?.toString()
    if (json.currency !== undefined) updateData.currency = json.currency
    if (json.description !== undefined) updateData.description = json.description
    if (json.date !== undefined) updateData.date = json.date
    if (json.paid_by !== undefined) updateData.paid_by = json.paid_by
    if (json.receipt_image_url !== undefined) updateData.receipt_image_url = json.receipt_image_url
    if (json.itinerary_item_id !== undefined) updateData.itinerary_item_id = json.itinerary_item_id || null

    const [updated] = await db
      .update(expenses)
      .set(updateData)
      .where(eq(expenses.id, id))
      .returning()

    // Sync trip actual_cost
    const [costResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)` })
      .from(expenses)
      .where(eq(expenses.trip_id, existing.trip_id))

    await db
      .update(trips)
      .set({ actual_cost: costResult.total, updated_at: new Date() })
      .where(eq(trips.id, existing.trip_id))

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error("PUT /api/expenses/[id] error:", error)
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
        id: expenses.id,
        trip_id: expenses.trip_id,
      })
      .from(expenses)
      .innerJoin(trips, eq(expenses.trip_id, trips.id))
      .where(and(eq(expenses.id, id), eq(trips.user_id, user.id)))
      .limit(1)

    if (!existing) {
      return NextResponse.json({ error: "Expense not found or unauthorized" }, { status: 404 })
    }

    await db.delete(expenses).where(eq(expenses.id, id))

    // Sync trip actual_cost
    const [costResult] = await db
      .select({ total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)` })
      .from(expenses)
      .where(eq(expenses.trip_id, existing.trip_id))

    await db
      .update(trips)
      .set({ actual_cost: costResult.total, updated_at: new Date() })
      .where(eq(trips.id, existing.trip_id))

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("DELETE /api/expenses/[id] error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
