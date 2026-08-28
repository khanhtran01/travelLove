import { getCurrentUser } from "@/lib/auth/session"
import { redirect, notFound } from "next/navigation"
import { db } from "@/lib/db"
import { trips, itineraryItems, expenses, media } from "@/lib/db/schema"
import { eq, and, sql } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function TripOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/login")
  }

  const { id } = await params

  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.user_id, user.id)))
    .limit(1)

  if (!trip) {
    notFound()
  }

  // Fetch count of items, expenses sum, media count
  const [itineraryCountResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(itineraryItems)
    .where(eq(itineraryItems.trip_id, id))

  const [expensesResult] = await db
    .select({ total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)` })
    .from(expenses)
    .where(eq(expenses.trip_id, id))

  const [mediaCountResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(media)
    .where(eq(media.trip_id, id))

  const totalBudget = Number(trip.total_budget || 0)
  const actualCost = Number(expensesResult?.total || 0)
  const itineraryCount = itineraryCountResult?.count || 0
  const mediaCount = mediaCountResult?.count || 0

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Mô tả chuyến đi</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {trip.description || "Chưa có mô tả nào."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin chung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Tổng ngân sách</p>
            <p className="text-2xl font-bold">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(totalBudget)}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Chi tiêu thực tế</p>
            <p className="text-2xl font-bold text-primary">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(actualCost)}
            </p>
          </div>
          <div className="pt-2 border-t flex justify-between text-sm text-muted-foreground">
            <span>Hoạt động: <strong>{itineraryCount}</strong></span>
            <span>Ảnh/Video: <strong>{mediaCount}</strong></span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
